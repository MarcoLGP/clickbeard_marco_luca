import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';

const authRoutes = Router();
const authController = new AuthController();

// Binding methods to preserve 'this' if needed
authRoutes.post('/register', authController.register.bind(authController));
authRoutes.post('/login', authController.login.bind(authController));
authRoutes.post('/refresh', authController.refresh.bind(authController));
authRoutes.post('/logout', authController.logout.bind(authController));

export default authRoutes;
