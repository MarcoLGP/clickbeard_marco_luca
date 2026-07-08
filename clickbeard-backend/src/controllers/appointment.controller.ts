import { Response, NextFunction } from 'express';
import { AppointmentService } from '../services/appointment.service';
import { AuthRequest } from '../types';

const appointmentService = new AppointmentService();

export class AppointmentController {
  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const clientId = req.user!.id;
      const { barberId, specialtyId, date, time } = req.body;
      const appointment = await appointmentService.create(clientId, barberId, specialtyId, date, time);
      res.status(201).json(appointment);
    } catch (err) {
      next(err);
    }
  }

  async list(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = req.user!;
      if (user.role === 'ADMIN') {
        const appts = await appointmentService.listForAdmin();
        res.json(appts);
      } else {
        const appts = await appointmentService.listForClient(user.id);
        res.json(appts);
      }
    } catch (err) {
      next(err);
    }
  }

  async getBarberSlots(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const barberId = Number(req.params.barberId);
      const date = req.query.date as string;
      if (!barberId || !date) {
        res.status(400).json({ message: 'barberId and date are required' });
        return;
      }
      const slots = await appointmentService.getBarberSlots(barberId, date);
      res.json(slots);
    } catch (err) {
      next(err);
    }
  }

  async cancel(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const user = req.user!;
      await appointmentService.cancel(Number(id), user.id, user.role === 'ADMIN');
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
}
