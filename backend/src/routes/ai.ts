import { Router, Response } from 'express';
import OpenAI from 'openai';
import { z } from 'zod';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

const DEFAULT_MODEL = 'nvidia/nemotron-3-ultra-550b-a55b';
const DEFAULT_FALLBACK_MODELS = ['nvidia/nemotron-3-nano-omni-30b-a3b-reasoning'];
const DEFAULT_BASE_URL = 'https://integrate.api.nvidia.com/v1';

// Validation schemas
const generateTestCasesSchema = z.object({
  requirement: z.string().min(10, 'Requirement must be at least 10 characters'),
  types: z.array(z.string()).default(['FUNCTIONAL']),
  module: z.string().optional(),
  priority: z.string().optional(),
});

const requirementSchema = z.object({
  requirement: z.string().min(10, 'Requirement must be at least 10 characters'),
});

interface TestCase {
  id: string;
  title: string;
  type: string;
  priority: string;
  severity: string;
  preconditions: string;
  testSteps: string[];
  testData?: string;
  expectedResult: string;
  module: string;
}

interface CoverageMetrics {
  functional: number;
  boundary: number;
  negative: number;
  security: number;
  api: number;
  accessibility: number;
  overall: number;
}

// ---------------------------------------------------------------------------
// NVIDIA NIM client (OpenAI-compatible chat completions API)
// https://integrate.api.nvidia.com/v1/chat/completions
// ---------------------------------------------------------------------------

let aiClient: OpenAI | null = null;
let aiClientKey = '';

const getAIClient = (): OpenAI => {
  const apiKey = process.env.NVIDIA_API_KEY?.trim();
  if (!apiKey) {
    throw new AppError(
      'AI service is not configured. Set NVIDIA_API_KEY on the server.',
      503
    );
  }
  if (!aiClient || aiClientKey !== apiKey) {
    aiClient = new OpenAI({
      apiKey,
      baseURL: process.env.NVIDIA_BASE_URL?.trim() || DEFAULT_BASE_URL,
      timeout: 180_000,
      maxRetries: 1,
    });
    aiClientKey = apiKey;
  }
  return aiClient;
};

const stripThinking = (text: string): string =>
  text.replace(/[\s\S]*?<\/think>/gi, '').trim();

const extractJSON = (raw: string): unknown => {
  const text = stripThinking(raw)
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(text);
  } catch {
    // Model may have wrapped the JSON in extra prose - try to slice it out.
  }

  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (first !== -1 && last > first) {
    try {
      return JSON.parse(text.slice(first, last + 1));
    } catch {
      // fall through to error below
    }
  }

  throw new AppError('AI returned an unreadable response. Please try again.', 502);
};

const getCandidateModels = (): string[] => {
  const primary = process.env.NVIDIA_MODEL?.trim() || DEFAULT_MODEL;
  const fallbacks = (process.env.NVIDIA_FALLBACK_MODELS ?? '')
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean);
  return Array.from(new Set([primary, ...fallbacks, ...DEFAULT_FALLBACK_MODELS]));
};

// NVIDIA NIM models stream reasoning tokens before the final answer. Using a
// streaming request keeps the connection alive (and avoids gateway timeouts
// that non-streaming requests hit on slower reasoning models) while we
// accumulate only the final `content` deltas.
const streamCompletion = async (
  client: OpenAI,
  model: string,
  systemPrompt: string,
  userPrompt: string
): Promise<string> => {
  const stream = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.5,
    top_p: 1,
    max_tokens: 8192,
    stream: true,
  });

  let content = '';
  for await (const chunk of stream) {
    const piece = chunk.choices[0]?.delta?.content;
    if (typeof piece === 'string' && piece) content += piece;
  }
  return content;
};

const chatJSON = async (systemPrompt: string, userPrompt: string): Promise<any> => {
  const client = getAIClient();
  const models = getCandidateModels();
  let lastError: AppError | null = null;

  for (const model of models) {
    try {
      const content = await streamCompletion(client, model, systemPrompt, userPrompt);
      if (!content.trim()) {
        throw new AppError('AI returned an empty response. Please try again.', 502);
      }
      return extractJSON(content);
    } catch (error) {
      if (error instanceof OpenAI.APIError) {
        if (error.status === 401 || error.status === 403) {
          // Bad key affects every model - fail fast.
          throw new AppError(
            `AI provider error (${error.status}): AI provider rejected the API key`,
            502
          );
        }
        lastError = new AppError(
          `AI provider error (${error.status ?? 'unknown'}): ${error.message}`,
          502
        );
      } else if (error instanceof AppError) {
        lastError = error;
      } else {
        lastError = new AppError(
          'Failed to reach the AI provider. Please try again.',
          502
        );
      }
      console.error(
        `[ai] model ${model} failed: ${(error as Error)?.message ?? String(error)}`
      );
    }
  }

  throw lastError ?? new AppError('AI generation failed. Please try again.', 502);
};

// ---------------------------------------------------------------------------
// Normalisation helpers for model output
// ---------------------------------------------------------------------------

const PRIORITIES = ['P0', 'P1', 'P2', 'P3'] as const;
const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'] as const;
const TEST_CASE_TYPES = new Set([
  'FUNCTIONAL', 'NEGATIVE', 'BOUNDARY', 'API', 'DATABASE', 'SECURITY',
  'ACCESSIBILITY', 'PERFORMANCE', 'SMOKE', 'REGRESSION', 'SANITY',
  'INTEGRATION', 'UI', 'MOBILE', 'EXPLORATORY', 'UAT',
]);

const toStringArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value
      .map((item) => (typeof item === 'string' ? item : JSON.stringify(item)))
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) return [value.trim()];
  return [];
};

const normalizeSteps = (value: unknown): string[] => {
  if (Array.isArray(value)) return toStringArray(value);
  if (typeof value === 'string') {
    return value
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(?:\d+[.)]|[-*])\s*/, '').trim())
      .filter(Boolean);
  }
  return [];
};

const normalizePriority = (value: unknown, fallback = 'P2'): string => {
  const normalized = String(value ?? '').trim().toUpperCase();
  return (PRIORITIES as readonly string[]).includes(normalized) ? normalized : fallback;
};

const normalizeSeverity = (value: unknown): string => {
  const normalized = String(value ?? '').trim().toLowerCase();
  return SEVERITIES.find((s) => s.toLowerCase() === normalized) ?? 'Medium';
};

const normalizeType = (value: unknown, fallback: string): string => {
  const normalized = String(value ?? '').trim().toUpperCase().replace(/[\s-]+/g, '_');
  return TEST_CASE_TYPES.has(normalized) ? normalized : fallback;
};

const normalizeModule = (value: unknown, fallback = 'General'): string =>
  String(value ?? '').trim() || fallback;

const clampPercent = (value: unknown): number | null => {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return null;
  return Math.max(0, Math.min(100, Math.round(num)));
};

const buildCoverage = (testCases: TestCase[], aiCoverage: unknown): CoverageMetrics => {
  const raw =
    aiCoverage && typeof aiCoverage === 'object'
      ? (aiCoverage as Record<string, unknown>)
      : {};

  const share = (type: string): number => {
    if (testCases.length === 0) return 0;
    return Math.round(
      (testCases.filter((tc) => tc.type === type).length / testCases.length) * 100
    );
  };

  const pick = (key: keyof CoverageMetrics, type: string): number =>
    clampPercent(raw[key]) ?? share(type);

  const coverage: CoverageMetrics = {
    functional: pick('functional', 'FUNCTIONAL'),
    boundary: pick('boundary', 'BOUNDARY'),
    negative: pick('negative', 'NEGATIVE'),
    security: pick('security', 'SECURITY'),
    api: pick('api', 'API'),
    accessibility: pick('accessibility', 'ACCESSIBILITY'),
    overall: 0,
  };

  const average = Math.round(
    (coverage.functional +
      coverage.boundary +
      coverage.negative +
      coverage.security +
      coverage.api +
      coverage.accessibility) /
      6
  );
  coverage.overall = clampPercent(raw.overall) ?? average;
  return coverage;
};

const normalizeAnalysis = (value: unknown) => {
  const raw =
    value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
  return {
    features: toStringArray(raw.features),
    validations: toStringArray(raw.validations),
    edgeCases: toStringArray(raw.edgeCases ?? raw.edge_cases),
    risks: toStringArray(raw.risks),
  };
};

// ---------------------------------------------------------------------------
// Real AI generation via NVIDIA NIM
// ---------------------------------------------------------------------------

const generateTestCasesWithAI = async (
  requirement: string,
  types: string[],
  module?: string,
  priority?: string
): Promise<{
  testCases: TestCase[];
  coverage: CoverageMetrics;
  analysis: { features: string[]; validations: string[]; edgeCases: string[]; risks: string[] };
}> => {
  const requestedTypes = types
    .map((t) => t.toUpperCase())
    .filter((t) => TEST_CASE_TYPES.has(t));
  const effectiveTypes = requestedTypes.length ? requestedTypes : ['FUNCTIONAL'];

  const systemPrompt = [
    'You are a senior QA engineer who writes precise, practical software test cases.',
    'Always reply with ONLY a valid JSON object. No markdown fences, no commentary.',
  ].join(' ');

  const userPrompt = [
    'Generate test cases for the requirement below.',
    '',
    `Requirement:\n"""\n${requirement}\n"""`,
    '',
    'Context:',
    `- Test case types to cover: ${effectiveTypes.join(', ')}`,
    module ? `- Module: ${module}` : '- Module: infer a short module name from the requirement',
    priority ? `- Default priority: ${priority}` : '- Default priority: assign P0-P3 based on risk',
    '',
    'Return exactly this JSON structure:',
    '{',
    '  "testCases": [',
    '    {',
    '      "title": "short descriptive title",',
    '      "type": "one of the requested types (uppercase)",',
    '      "priority": "P0 | P1 | P2 | P3",',
    '      "severity": "Critical | High | Medium | Low",',
    '      "preconditions": "state required before running the test",',
    '      "testSteps": ["step 1", "step 2"],',
    '      "testData": "optional concrete test data",',
    '      "expectedResult": "observable expected outcome",',
    '      "module": "feature/module name"',
    '    }',
    '  ],',
    '  "coverage": { "functional": 0-100, "boundary": 0-100, "negative": 0-100, "security": 0-100, "api": 0-100, "accessibility": 0-100, "overall": 0-100 },',
    '  "analysis": { "features": ["..."], "validations": ["..."], "edgeCases": ["..."], "risks": ["..."] }',
    '}',
    '',
    'Rules:',
    '- Write 2 specific test cases per requested type, at most 12 test cases total.',
    '- Stay strictly faithful to the requirement; do not invent unrelated features.',
    `- Every test case "type" must be one of: ${effectiveTypes.join(', ')}.`,
    '- testSteps must be a non-empty ordered list of concrete actions.',
    '- coverage values are integer percentages estimating how well these test cases cover each area for this requirement.',
  ].join('\n');

  const raw = await chatJSON(systemPrompt, userPrompt);
  const rawCases: unknown[] | null = Array.isArray(raw?.testCases)
    ? raw.testCases
    : Array.isArray(raw?.test_cases)
      ? raw.test_cases
      : null;

  if (!rawCases || rawCases.length === 0) {
    throw new AppError('AI did not return any test cases. Please try again.', 502);
  }

  const fallbackType = effectiveTypes[0];
  const fallbackPriority = normalizePriority(priority, 'P2');
  const testCases: TestCase[] = [];
  let idCounter = 1;

  for (const item of rawCases) {
    if (!item || typeof item !== 'object') continue;
    const c = item as Record<string, unknown>;

    const title = String(c.title ?? '').trim();
    const expectedResult = String(c.expectedResult ?? c.expected_result ?? '').trim();
    const testSteps = normalizeSteps(c.testSteps ?? c.test_steps ?? c.steps);
    if (!title || !expectedResult || testSteps.length === 0) continue;

    const testDataValue = c.testData ?? c.test_data;
    const testCase: TestCase = {
      id: `TC-${String(idCounter++).padStart(3, '0')}`,
      title,
      type: normalizeType(c.type ?? c.testType ?? c.test_type, fallbackType),
      priority: normalizePriority(c.priority, fallbackPriority),
      severity: normalizeSeverity(c.severity),
      preconditions:
        String(c.preconditions ?? c.pre_conditions ?? '').trim() || 'None',
      testSteps,
      expectedResult,
      module: normalizeModule(c.module, normalizeModule(module, 'General')),
    };
    if (testDataValue !== undefined && testDataValue !== null && String(testDataValue).trim()) {
      testCase.testData = String(testDataValue).trim();
    }
    testCases.push(testCase);
  }

  if (testCases.length === 0) {
    throw new AppError(
      'AI returned test cases in an unexpected format. Please try again.',
      502
    );
  }

  return {
    testCases,
    coverage: buildCoverage(testCases, raw?.coverage),
    analysis: normalizeAnalysis(raw?.analysis),
  };
};

// Analyze requirement
/**
 * @swagger
 * /api/ai/analyze:
 *   post:
 *     summary: Analyze a requirement and extract features
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               requirement:
 *                 type: string
 *     responses:
 *       200:
 *         description: Analysis results
 */
router.post('/analyze', authenticate, async (req: AuthRequest, res: Response) => {
  const { requirement } = requirementSchema.parse(req.body);

  const raw = await chatJSON(
    'You are a senior QA analyst. Always reply with ONLY a valid JSON object. No markdown fences, no commentary.',
    [
      'Analyze the following requirement for testing.',
      `Requirement:\n"""\n${requirement}\n"""`,
      '',
      'Return exactly this JSON:',
      '{ "analysis": { "features": ["..."], "validations": ["..."], "edgeCases": ["..."], "risks": ["..."] } }',
      'Each list must contain concise, requirement-specific items (3-6 items each).',
    ].join('\n')
  );

  const analysis = normalizeAnalysis(raw?.analysis ?? raw);
  if (
    analysis.features.length === 0 &&
    analysis.validations.length === 0 &&
    analysis.edgeCases.length === 0 &&
    analysis.risks.length === 0
  ) {
    throw new AppError('AI returned an unexpected analysis format. Please try again.', 502);
  }

  res.json({ analysis });
});

// Generate test cases
/**
 * @swagger
 * /api/ai/generate:
 *   post:
 *     summary: Generate test cases using AI
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - requirement
 *             properties:
 *               requirement:
 *                 type: string
 *               types:
 *                 type: array
 *                 items:
 *                   type: string
 *               module:
 *                 type: string
 *     responses:
 *       200:
 *         description: Generated test cases
 */
router.post('/generate', authenticate, async (req: AuthRequest, res: Response) => {
  const { requirement, types, module, priority } = generateTestCasesSchema.parse(req.body);

  // Check usage limits
  const userPlan = req.user?.plan || 'free';
  const dailyLimit = userPlan === 'free' ? 50 : userPlan === 'pro' ? 1000 : 10000;

  if (req.user && req.user.dailyUsage >= dailyLimit) {
    throw new AppError(`Daily limit reached (${dailyLimit} test cases). Upgrade your plan.`, 403);
  }

  const result = await generateTestCasesWithAI(requirement, types, module, priority);
  res.json(result);
});

// Calculate coverage
/**
 * @swagger
 * /api/ai/coverage:
 *   post:
 *     summary: Calculate test coverage metrics
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Coverage metrics
 */
router.post('/coverage', authenticate, async (req: AuthRequest, res: Response) => {
  const { testCaseIds } = req.body;

  // Static estimate (not AI generated)
  const coverage: CoverageMetrics = {
    functional: 85,
    boundary: 70,
    negative: 65,
    security: 50,
    api: 80,
    accessibility: 45,
    overall: 72,
  };

  res.json({ coverage });
});

// Bug prediction
/**
 * @swagger
 * /api/ai/bug-predict:
 *   post:
 *     summary: Predict potential bugs from requirements
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Bug predictions
 */
router.post('/bug-predict', authenticate, async (req: AuthRequest, res: Response) => {
  const { requirement } = requirementSchema.parse(req.body);

  const raw = await chatJSON(
    'You are a senior QA engineer specialising in risk analysis. Always reply with ONLY a valid JSON object. No markdown fences, no commentary.',
    [
      'Predict likely bugs and risks for the following requirement.',
      `Requirement:\n"""\n${requirement}\n"""`,
      '',
      'Return exactly this JSON:',
      '{ "predictions": { "riskScore": 0-100, "highRiskAreas": ["..."], "commonDefects": ["..."], "recommendations": ["..."] } }',
      'riskScore is an integer from 0 (low risk) to 100 (high risk). Lists must be specific to the requirement (2-5 items each).',
    ].join('\n')
  );

  const p = (raw?.predictions && typeof raw.predictions === 'object'
    ? raw.predictions
    : raw) as Record<string, unknown>;

  const predictions = {
    riskScore: clampPercent(p.riskScore ?? p.risk_score) ?? 50,
    highRiskAreas: toStringArray(p.highRiskAreas ?? p.high_risk_areas),
    commonDefects: toStringArray(p.commonDefects ?? p.common_defects),
    recommendations: toStringArray(p.recommendations),
  };

  if (
    predictions.highRiskAreas.length === 0 &&
    predictions.commonDefects.length === 0 &&
    predictions.recommendations.length === 0
  ) {
    throw new AppError('AI returned unexpected predictions. Please try again.', 502);
  }

  res.json({ predictions });
});

export default router;
