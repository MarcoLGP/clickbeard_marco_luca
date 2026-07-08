import { Router } from 'express';
import { AppointmentController } from '../controllers/appointment.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const appointmentRoutes = Router();
const appointmentController = new AppointmentController();

// All appointment routes require authentication
appointmentRoutes.use(authMiddleware);

appointmentRoutes.post('/', appointmentController.create);
appointmentRoutes.get('/', appointmentController.list);
appointmentRoutes.get('/barber/:barberId/slots', appointmentController.getBarberSlots);
appointmentRoutes.delete('/:id', appointmentController.cancel);

export default appointmentRoutes;
