import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { AppError } from './errorHandler';

const prisma = new PrismaClient();

export interface AuthRequest extends Request {
  userId?: string;
  user?: any;
}

export interface TokenPayload {
  userId: string;
  ver?: number;
}

const publicUserSelect = {
  id: true,
  email: true,
  name: true,
  image: true,
  company: true,
  jobTitle: true,
  plan: true,
  dailyUsage: true,
  tokenVersion: true,
  createdAt: true,
} as const;

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401);
    }
    
    const token = authHeader.split(' ')[1];
    const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';
    
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: publicUserSelect,
    });
    
    if (!user) {
      throw new AppError('User not found', 401);
    }

    // Tokens issued before logout are rejected after the token version is bumped.
    if ((decoded.ver ?? 0) !== user.tokenVersion) {
      throw new AppError('Session expired. Please log in again.', 401);
    }
    
    const { tokenVersion: _tokenVersion, ...safeUser } = user;
    req.userId = safeUser.id;
    req.user = safeUser;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      next(new AppError('Token expired', 401));
    } else if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Invalid token', 401));
    } else {
      next(error);
    }
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }
    
    const token = authHeader.split(' ')[1];
    const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';
    
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: publicUserSelect,
    });
    
    if (user && (decoded.ver ?? 0) === user.tokenVersion) {
      const { tokenVersion: _tokenVersion, ...safeUser } = user;
      req.userId = safeUser.id;
      req.user = safeUser;
    }
    
    next();
  } catch {
    next();
  }
};
