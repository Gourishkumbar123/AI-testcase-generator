import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { AppError } from '../middleware/errorHandler';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Fields that are safe to return to the client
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

// Validation schemas
const registerSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().trim().min(1, 'Name is required'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(100, 'Name is too long').optional(),
    email: z.string().trim().email('Invalid email address').optional(),
    company: z.string().trim().max(100, 'Company name is too long').nullable().optional(),
    jobTitle: z.string().trim().max(100, 'Job title is too long').nullable().optional(),
    image: z.string().max(4_000_000, 'Image is too large (max 2MB)').nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'No fields to update',
  });

// Helper to generate JWT
const generateToken = (userId: string, tokenVersion = 0): string => {
  return jwt.sign({ userId, ver: tokenVersion }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
};

const normalizeOptional = (value: string | null | undefined): string | null | undefined => {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
};

// Register
/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - name
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Invalid input
 *       409:
 *         description: Email already exists
 */
router.post('/register', async (req: Request, res: Response) => {
  const { email, password, name } = registerSchema.parse(req.body);

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new AppError('Email already exists', 409);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
      provider: 'email',
    },
    select: publicUserSelect,
  });

  // Generate token
  const token = generateToken(user.id, 0);

  res.status(201).json({
    message: 'User registered successfully',
    user,
    token,
  });
});

// Login
/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);

  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user || !user.password) {
    throw new AppError('Invalid credentials', 401);
  }

  // Check password
  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    throw new AppError('Invalid credentials', 401);
  }

  // Generate token
  const token = generateToken(user.id, user.tokenVersion);

  const {
    id, email: userEmail, name, image, company, jobTitle, plan, dailyUsage, createdAt,
  } = user;

  res.json({
    message: 'Login successful',
    user: { id, email: userEmail, name, image, company, jobTitle, plan, dailyUsage, createdAt },
    token,
  });
});

// Get current user
/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get current user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current user
 *       401:
 *         description: Unauthorized
 */
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  res.json({
    user: req.user,
  });
});

// Update current user's profile
/**
 * @swagger
 * /api/auth/me:
 *   patch:
 *     summary: Update current user's profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile updated
 *       400:
 *         description: Invalid input
 *       409:
 *         description: Email already in use
 */
router.patch('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const data = updateProfileSchema.parse(req.body);

  if (data.email && data.email !== req.user.email) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing && existing.id !== req.userId) {
      throw new AppError('Email already in use', 409);
    }
  }

  if (data.image !== undefined && data.image !== null) {
    const image = data.image.trim();
    const isDataUrl = /^data:image\/(png|jpe?g|gif|webp);base64,[a-zA-Z0-9+/=]+$/.test(image);
    const isHttpUrl = /^https?:\/\/\S+$/i.test(image);
    if (!isDataUrl && !isHttpUrl) {
      throw new AppError('Invalid image format', 400);
    }
    data.image = image;
  }

  const updateData: {
    name?: string;
    email?: string;
    company?: string | null;
    jobTitle?: string | null;
    image?: string | null;
  } = {};

  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.company !== undefined) updateData.company = normalizeOptional(data.company);
  if (data.jobTitle !== undefined) updateData.jobTitle = normalizeOptional(data.jobTitle);
  if (data.image !== undefined) updateData.image = normalizeOptional(data.image);

  const user = await prisma.user.update({
    where: { id: req.userId },
    data: updateData,
    select: publicUserSelect,
  });

  res.json({
    message: 'Profile updated successfully',
    user,
  });
});

// Logout
/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Logout and invalidate the current token
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out
 */
router.post('/logout', authenticate, async (req: AuthRequest, res: Response) => {
  // Bump the token version so every token issued before this logout is rejected.
  await prisma.user.update({
    where: { id: req.userId },
    data: { tokenVersion: { increment: 1 } },
  });

  res.json({ message: 'Logged out successfully' });
});

export default router;
