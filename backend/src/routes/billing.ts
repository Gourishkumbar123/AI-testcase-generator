import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { PLANS, PLAN_IDS, getPlan } from '../lib/plans';

const router = Router();
const prisma = new PrismaClient();

const publicUserSelect = {
  id: true,
  email: true,
  name: true,
  image: true,
  company: true,
  jobTitle: true,
  plan: true,
  dailyUsage: true,
  createdAt: true,
} as const;

const changePlanSchema = z.object({
  plan: z.enum(PLAN_IDS, {
    errorMap: () => ({ message: 'Plan must be one of: free, pro, team' }),
  }),
});

async function getUsage(userId: string, plan: string, dailyUsage: number) {
  const [projects, testCases, testData] = await Promise.all([
    prisma.project.count({ where: { userId } }),
    prisma.testCase.count({ where: { userId } }),
    prisma.testData.count({ where: { userId } }),
  ]);

  const planConfig = getPlan(plan);

  return {
    dailyUsage,
    dailyLimit: planConfig.dailyLimit,
    projects,
    projectLimit: planConfig.projectLimit,
    testCases,
    testData,
  };
}

// Get current plan, usage and available plans
/**
 * @swagger
 * /api/billing:
 *   get:
 *     summary: Get current subscription, usage and available plans
 *     tags: [Billing]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Billing summary
 */
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const usage = await getUsage(req.userId!, req.user.plan, req.user.dailyUsage);

  res.json({
    plan: getPlan(req.user.plan),
    plans: PLAN_IDS.map((id) => PLANS[id]),
    usage,
  });
});

// Change the current plan
/**
 * @swagger
 * /api/billing/change-plan:
 *   post:
 *     summary: Change the current user's plan
 *     tags: [Billing]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - plan
 *             properties:
 *               plan:
 *                 type: string
 *                 enum: [free, pro, team]
 *     responses:
 *       200:
 *         description: Plan updated
 *       400:
 *         description: Invalid plan or already on that plan
 */
router.post('/change-plan', authenticate, async (req: AuthRequest, res: Response) => {
  const { plan } = changePlanSchema.parse(req.body);

  if (plan === req.user.plan) {
    throw new AppError(`You are already on the ${getPlan(plan).name} plan`, 400);
  }

  const user = await prisma.user.update({
    where: { id: req.userId },
    data: { plan },
    select: publicUserSelect,
  });

  const message =
    plan === 'free'
      ? 'Your plan has been changed to Free'
      : `Your plan has been changed to ${getPlan(plan).name}`;

  res.json({
    message,
    user,
    plan: getPlan(plan),
  });
});

export default router;
