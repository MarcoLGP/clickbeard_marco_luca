import { Request, Response, NextFunction } from 'express';
import { BarberService } from '../services/barber.service';

const barberService = new BarberService();

export class BarberController {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, age, hiredAt, specialtyIds } = req.body;
      const barber = await barberService.create(name, age, hiredAt, specialtyIds);
      res.status(201).json(barber);
    } catch (err) {
      next(err);
    }
  }

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const barbers = await barberService.list();
      res.json(barbers);
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const barber = await barberService.update(Number(id), req.body);
      res.json(barber);
    } catch (err) {
      next(err);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await barberService.delete(Number(id));
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}
