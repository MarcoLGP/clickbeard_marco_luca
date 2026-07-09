import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export const validateRequest = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        res.status(400).json({
          message: 'Falha na validação',
          errors: err.issues.map((e) => ({ path: e.path.join('.'), message: e.message }))
        });
      } else {
        next(err);
      }
    }
  };
};
