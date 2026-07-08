import { Router } from 'express';
import { BarberController } from '../controllers/barber.controller';
import { authMiddleware, adminMiddleware } from '../middlewares/auth.middleware';

const barberRoutes = Router();
const barberController = new BarberController();

// Clients and admins can list
barberRoutes.get('/', authMiddleware, barberController.list);

// Only admins can modify
barberRoutes.post('/', authMiddleware, adminMiddleware, barberController.create);
barberRoutes.put('/:id', authMiddleware, adminMiddleware, barberController.update);
barberRoutes.delete('/:id', authMiddleware, adminMiddleware, barberController.delete);

export default barberRoutes;
