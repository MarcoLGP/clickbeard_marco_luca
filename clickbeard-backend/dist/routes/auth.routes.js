"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const validate_middleware_1 = require("../middlewares/validate.middleware");
const zod_1 = require("zod");
const authRoutes = (0, express_1.Router)();
const authController = new auth_controller_1.AuthController();
const registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
    email: zod_1.z.string().email('Formato de e-mail inválido'),
    password: zod_1.z.string().min(6, 'Senha deve ter pelo menos 6 caracteres')
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Formato de e-mail inválido'),
    password: zod_1.z.string().min(1, 'Senha é obrigatória')
});
// Binding methods to preserve 'this' if needed
authRoutes.post('/register', (0, validate_middleware_1.validateRequest)(registerSchema), authController.register.bind(authController));
authRoutes.post('/login', (0, validate_middleware_1.validateRequest)(loginSchema), authController.login.bind(authController));
authRoutes.post('/refresh', authController.refresh.bind(authController));
authRoutes.post('/logout', authController.logout.bind(authController));
exports.default = authRoutes;
//# sourceMappingURL=auth.routes.js.map