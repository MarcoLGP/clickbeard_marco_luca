import { Router } from 'express';
import { BarberController } from '../controllers/barber.controller';
import { authMiddleware, adminMiddleware } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { z } from 'zod';

const barberRoutes = Router();
const barberController = new BarberController();

const createBarberSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  age: z.number().int().min(18, 'Idade mínima é 18').max(70, 'Idade máxima é 70'),
  hiredAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato YYYY-MM-DD'),
  specialtyIds: z.array(z.number().int().positive()).min(1, 'Selecione ao menos uma especialidade'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
});

// Clients and admins can list
barberRoutes.get('/', authMiddleware, barberController.list);

// Barber self-service
barberRoutes.get('/me', authMiddleware, barberController.getMe);
barberRoutes.patch('/me/specialties', authMiddleware, barberController.updateMySpecialties);

// Only admins can create and delete
barberRoutes.post('/', authMiddleware, adminMiddleware, validateRequest(createBarberSchema), barberController.create);
barberRoutes.delete('/:id', authMiddleware, adminMiddleware, barberController.delete);

export default barberRoutes;
