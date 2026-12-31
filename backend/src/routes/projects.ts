import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { getPlan } from '../lib/plans';

const router = Router();
const prisma = new PrismaClient();

const createProjectSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
});

const updateProjectSchema = createProjectSchema.partial();

// Get all projects
/**
 * @swagger
 * /api/projects:
 *   get:
 *     summary: Get all projects
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of projects
 */
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  const projects = await prisma.project.findMany({
    where: { userId: req.userId },
    orderBy: { updatedAt: 'desc' },
    include: {
      _count: {
        select: { testCases: true },
      },
    },
  });

  res.json({
    projects: projects.map(p => ({
      ...p,
      testCaseCount: p._count.testCases,
      _count: undefined,
    })),
  });
});

// Get single project
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const project = await prisma.project.findFirst({
    where: {
      id: req.params.id,
      userId: req.userId,
    },
    include: {
      testCases: {
        take: 10,
        orderBy: { createdAt: 'desc' },
      },
      _count: {
        select: { testCases: true },
      },
    },
  });

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  res.json({
    ...project,
    testCaseCount: project._count.testCases,
    _count: undefined,
  });
});

// Create project
/**
 * @swagger
 * /api/projects:
 *   post:
 *     summary: Create a new project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Project created
 */
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const data = createProjectSchema.parse(req.body);

    // Check plan limits
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      include: { _count: { select: { projects: true } } },
    });

    const projectLimit = getPlan(user?.plan).projectLimit;
    if (projectLimit !== null && (user?._count.projects || 0) >= projectLimit) {
      throw new AppError(`Free plan limited to ${projectLimit} projects. Upgrade to Pro.`, 403);
    }

    const project = await prisma.project.create({
      data: {
        ...data,
        userId: req.userId!,
      },
    });

    res.status(201).json({
      ...project,
      testCaseCount: 0,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
    } else {
      throw error;
    }
  }
});

// Update project
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const data = updateProjectSchema.parse(req.body);

    const existing = await prisma.project.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });

    if (!existing) {
      throw new AppError('Project not found', 404);
    }

    const project = await prisma.project.update({
      where: { id: req.params.id },
      data,
    });

    res.json({
      ...project,
      testCaseCount: 0,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
    } else {
      throw error;
    }
  }
});

// Delete project
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const project = await prisma.project.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });

  if (!project) {
    throw new AppError('Project not found', 404);
  }

  await prisma.project.delete({
    where: { id: req.params.id },
  });

  res.json({ message: 'Project deleted successfully' });
});

export default router;
