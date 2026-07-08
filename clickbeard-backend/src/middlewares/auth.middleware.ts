import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './error.middleware';
import { AuthRequest, UserPayload } from '../types';

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies.accessToken;

  if (!token) {
    throw new AppError('JWT token is missing from cookies', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as UserPayload;
    req.user = decoded;
    next();
  } catch {
    throw new AppError('Invalid JWT token', 401);
  }
}

export function adminMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'ADMIN') {
    throw new AppError('Access denied. Admins only.', 403);
  }
  next();
}
