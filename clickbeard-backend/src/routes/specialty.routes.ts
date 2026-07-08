import { Router } from 'express';
import { SpecialtyController } from '../controllers/specialty.controller';
import { authMiddleware, adminMiddleware } from '../middlewares/auth.middleware';

const specialtyRoutes = Router();
const specialtyController = new SpecialtyController();

// Clients and admins can list
specialtyRoutes.get('/', authMiddleware, specialtyController.list);

// Only admins can modify
specialtyRoutes.post('/', authMiddleware, adminMiddleware, specialtyController.create);
specialtyRoutes.put('/:id', authMiddleware, adminMiddleware, specialtyController.update);
specialtyRoutes.delete('/:id', authMiddleware, adminMiddleware, specialtyController.delete);

export default specialtyRoutes;
