import { Router } from 'express';
import authRoutes from './auth.routes';
import specialtyRoutes from './specialty.routes';
import barberRoutes from './barber.routes';
import appointmentRoutes from './appointment.routes';

const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/specialties', specialtyRoutes);
routes.use('/barbers', barberRoutes);
routes.use('/appointments', appointmentRoutes);

export default routes;
