import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from './error.middleware';
import { AuthRequest, UserPayload } from '../types';

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const token = req.cookies.accessToken;

  if (!token) {
    throw new AppError('Token JWT ausente nos cookies', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as UserPayload;
    req.user = decoded;
    next();
  } catch {
    throw new AppError('Token JWT inválido', 401);
  }
}

export function adminMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'ADMIN') {
    throw new AppError('Acesso negado. Apenas administradores.', 403);
  }
  next();
}
