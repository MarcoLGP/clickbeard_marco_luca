import { Response, NextFunction } from 'express';
import { BarberService } from '../services/barber.service';
import { AuthRequest } from '../types';

const barberService = new BarberService();

export class BarberController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { name, age, hiredAt, specialtyIds, email, password } = req.body;
      const barber = await barberService.create(name, age, hiredAt, specialtyIds, email, password);
      res.status(201).json(barber);
    } catch (err) {
      next(err);
    }
  }

  async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const barbers = await barberService.list();
      res.json(barbers);
    } catch (err) {
      next(err);
    }
  }

  async getMe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const barber = await barberService.findByUserId(req.user!.id);
      if (!barber) {
        res.status(404).json({ message: 'Perfil de barbeiro não encontrado' });
        return;
      }
      res.json(barber);
    } catch (err) {
      next(err);
    }
  }

  async updateMySpecialties(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const barber = await barberService.findByUserId(req.user!.id);
      if (!barber) {
        res.status(404).json({ message: 'Perfil de barbeiro não encontrado' });
        return;
      }
      const updated = await barberService.updateSpecialties(barber.id, req.body.specialtyIds);
      res.json(updated);
    } catch (err) {
      next(err);
    }
  }

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const barber = await barberService.update(Number(id), req.body);
      res.json(barber);
    } catch (err) {
      next(err);
    }
  }

  async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      await barberService.delete(Number(id));
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}
