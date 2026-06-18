import { Router, Response } from 'express';
import { PrismaClient, TestCaseType, Priority, Severity, Status } from '@prisma/client';
import { z } from 'zod';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Validation schema
const createTestCaseSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  type: z.nativeEnum(TestCaseType),
  priority: z.nativeEnum(Priority).optional().default(Priority.P2),
  severity: z.nativeEnum(Severity).optional().default(Severity.Medium),
  preconditions: z.string().min(1, 'Preconditions are required'),
  testSteps: z.array(z.string()).min(1, 'At least one test step is required'),
  testData: z.string().optional(),
  expectedResult: z.string().min(1, 'Expected result is required'),
  module: z.string().optional(),
  projectId: z.string().optional(),
  status: z.nativeEnum(Status).optional().default(Status.draft),
  sourceRequirement: z.string().optional(),
});

const updateTestCaseSchema = createTestCaseSchema.partial();

// Get all test cases
/**
 * @swagger
 * /api/test-cases:
 *   get:
 *     summary: Get all test cases for the authenticated user
 *     tags: [Test Cases]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: projectId
 *         schema:
 *           type: string
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of test cases
 */
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const { page = 1, limit = 20, projectId, type, status, search } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = {
    userId: req.userId,
  };

  if (projectId) where.projectId = projectId;
  if (type) where.type = type;
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { title: { contains: String(search), mode: 'insensitive' } },
      { description: { contains: String(search), mode: 'insensitive' } },
    ];
  }

  const [testCases, total] = await Promise.all([
    prisma.testCase.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        project: {
          select: { id: true, name: true },
        },
      },
    }),
    prisma.testCase.count({ where }),
  ]);

  // Parse testSteps JSON for each test case
  const parsedTestCases = testCases.map(tc => ({
    ...tc,
    testSteps: JSON.parse(tc.testSteps),
  }));

  res.json({
    testCases: parsedTestCases,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit)),
    },
  });
});

// Get single test case
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const testCase = await prisma.testCase.findFirst({
    where: {
      id: req.params.id,
      userId: req.userId,
    },
    include: {
      project: {
        select: { id: true, name: true },
      },
    },
  });

  if (!testCase) {
    throw new AppError('Test case not found', 404);
  }

  res.json({
    ...testCase,
    testSteps: JSON.parse(testCase.testSteps),
  });
});

// Create test case
/**
 * @swagger
 * /api/test-cases:
 *   post:
 *     summary: Create a new test case
 *     tags: [Test Cases]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - type
 *               - preconditions
 *               - testSteps
 *               - expectedResult
 *             properties:
 *               title:
 *                 type: string
 *               type:
 *                 type: string
 *               preconditions:
 *                 type: string
 *               testSteps:
 *                 type: array
 *                 items:
 *                   type: string
 *               expectedResult:
 *                 type: string
 *     responses:
 *       201:
 *         description: Test case created
 */
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const data = createTestCaseSchema.parse(req.body);

    // Check project ownership if projectId provided
    if (data.projectId) {
      const project = await prisma.project.findFirst({
        where: { id: data.projectId, userId: req.userId },
      });
      if (!project) {
        throw new AppError('Project not found', 404);
      }
    }

    const testCase = await prisma.testCase.create({
      data: {
        ...data,
        testSteps: JSON.stringify(data.testSteps),
        userId: req.userId!,
      },
    });

    res.status(201).json({
      ...testCase,
      testSteps: JSON.parse(testCase.testSteps),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
    } else {
      throw error;
    }
  }
});

// Update test case
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const data = updateTestCaseSchema.parse(req.body);

    const existing = await prisma.testCase.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!existing) {
      throw new AppError('Test case not found', 404);
    }

    const updateData: any = { ...data };
    if (data.testSteps) {
      updateData.testSteps = JSON.stringify(data.testSteps);
    }

    const testCase = await prisma.testCase.update({
      where: { id: req.params.id },
      data: updateData,
    });

    res.json({
      ...testCase,
      testSteps: JSON.parse(testCase.testSteps),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
    } else {
      throw error;
    }
  }
});

// Delete test case
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const testCase = await prisma.testCase.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });

  if (!testCase) {
    throw new AppError('Test case not found', 404);
  }

  await prisma.testCase.delete({
    where: { id: req.params.id },
  });

  res.json({ message: 'Test case deleted successfully' });
});

// Bulk delete
router.post('/bulk-delete', authenticate, async (req: AuthRequest, res: Response) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.length === 0) {
    throw new AppError('Invalid IDs array', 400);
  }

  await prisma.testCase.deleteMany({
    where: {
      id: { in: ids },
      userId: req.userId,
    },
  });

  res.json({ message: 'Test cases deleted successfully' });
});

// Export test cases
router.post('/export', authenticate, async (req: AuthRequest, res: Response) => {
  const { ids, format = 'json' } = req.body;

  const where: any = { userId: req.userId };
  if (ids && ids.length > 0) {
    where.id = { in: ids };
  }

  const testCases = await prisma.testCase.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });

  const parsedTestCases = testCases.map(tc => ({
    ...tc,
    testSteps: JSON.parse(tc.testSteps),
  }));

  if (format === 'json') {
    res.json({ testCases: parsedTestCases });
  } else {
    // For other formats, the frontend handles conversion
    res.json({ testCases: parsedTestCases, format });
  }
});

export default router;
