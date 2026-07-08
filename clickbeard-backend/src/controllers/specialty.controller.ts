import { Request, Response, NextFunction } from 'express';
import { SpecialtyService } from '../services/specialty.service';

const specialtyService = new SpecialtyService();

export class SpecialtyController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { name } = req.body;
      const specialty = await specialtyService.create(name);
      res.status(201).json(specialty);
    } catch (err) {
      next(err);
    }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const specialties = await specialtyService.list();
      res.json(specialties);
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { name } = req.body;
      const specialty = await specialtyService.update(Number(id), name);
      res.json(specialty);
    } catch (err) {
      next(err);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await specialtyService.delete(Number(id));
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}
