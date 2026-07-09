"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const specialty_controller_1 = require("../controllers/specialty.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const specialtyRoutes = (0, express_1.Router)();
const specialtyController = new specialty_controller_1.SpecialtyController();
// Clients and admins can list
specialtyRoutes.get('/', auth_middleware_1.authMiddleware, specialtyController.list);
// Only admins can modify
specialtyRoutes.post('/', auth_middleware_1.authMiddleware, auth_middleware_1.adminMiddleware, specialtyController.create);
specialtyRoutes.put('/:id', auth_middleware_1.authMiddleware, auth_middleware_1.adminMiddleware, specialtyController.update);
specialtyRoutes.delete('/:id', auth_middleware_1.authMiddleware, auth_middleware_1.adminMiddleware, specialtyController.delete);
exports.default = specialtyRoutes;
//# sourceMappingURL=specialty.routes.js.map