import { Router, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: './uploads',
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'text/csv',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/json',
      'application/xml',
      'text/xml',
      'image/png',
      'image/jpeg',
      'image/webp',
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});

// Upload file
/**
 * @swagger
 * /api/files/upload:
 *   post:
 *     summary: Upload a file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: File uploaded
 */
router.post('/upload', authenticate, upload.single('file'), async (req: AuthRequest, res: Response) => {
  if (!req.file) {
    throw new AppError('No file uploaded', 400);
  }

  const file = await prisma.file.create({
    data: {
      name: req.file.originalname,
      type: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      userId: req.userId!,
    },
  });

  res.status(201).json({
    file: {
      id: file.id,
      name: file.name,
      type: file.type,
      size: file.size,
    },
  });
});

// Get file
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const file = await prisma.file.findFirst({
    where: {
      id: req.params.id,
      userId: req.userId,
    },
  });

  if (!file) {
    throw new AppError('File not found', 404);
  }

  res.json({
    id: file.id,
    name: file.name,
    type: file.type,
    size: file.size,
    createdAt: file.createdAt,
  });
});

// Delete file
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  const file = await prisma.file.findFirst({
    where: {
      id: req.params.id,
      userId: req.userId,
    },
  });

  if (!file) {
    throw new AppError('File not found', 404);
  }

  await prisma.file.delete({
    where: { id: req.params.id },
  });

  res.json({ message: 'File deleted successfully' });
});

// Error handling for multer
router.use((err: Error, req: AuthRequest, res: Response, next: any) => {
  if (err.message === 'Invalid file type') {
    res.status(400).json({ error: 'Invalid file type. Allowed: PDF, DOC, DOCX, TXT, CSV, XLSX, JSON, XML, PNG, JPG, WEBP' });
  } else if (err.message.includes('File too large')) {
    res.status(400).json({ error: 'File too large. Maximum size is 10MB' });
  } else {
    next(err);
  }
});

export default router;
