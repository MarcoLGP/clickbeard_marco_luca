import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validateRequest } from '../middlewares/validate.middleware';
import { authMiddleware } from '../middlewares/auth.middleware';
import { z } from 'zod';

const authRoutes = Router();
const authController = new AuthController();

const registerSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('Formato de e-mail inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres')
});

const loginSchema = z.object({
  email: z.string().email('Formato de e-mail inválido'),
  password: z.string().min(1, 'Senha é obrigatória')
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Senha atual é obrigatória'),
  newPassword: z.string().min(6, 'Nova senha deve ter pelo menos 6 caracteres')
});

const forgotPasswordSchema = z.object({
  email: z.string().email('Formato de e-mail inválido')
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token é obrigatório'),
  newPassword: z.string().min(6, 'Nova senha deve ter pelo menos 6 caracteres')
});

const validateTokenSchema = z.object({
  token: z.string().min(1, 'Token é obrigatório')
});

// Binding methods to preserve 'this' if needed
authRoutes.post('/register', validateRequest(registerSchema), authController.register.bind(authController));
authRoutes.post('/login', validateRequest(loginSchema), authController.login.bind(authController));
authRoutes.post('/refresh', authController.refresh.bind(authController));
authRoutes.patch('/password', authMiddleware, validateRequest(changePasswordSchema), authController.changePassword.bind(authController));
authRoutes.post('/forgot-password', validateRequest(forgotPasswordSchema), authController.forgotPassword.bind(authController));
authRoutes.post('/validate-reset-token', validateRequest(validateTokenSchema), authController.validateResetToken.bind(authController));
authRoutes.post('/reset-password', validateRequest(resetPasswordSchema), authController.resetPassword.bind(authController));
authRoutes.post('/logout', authController.logout.bind(authController));

export default authRoutes;
