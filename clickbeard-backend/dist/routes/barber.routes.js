"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const barber_controller_1 = require("../controllers/barber.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const barberRoutes = (0, express_1.Router)();
const barberController = new barber_controller_1.BarberController();
// Clients and admins can list
barberRoutes.get('/', auth_middleware_1.authMiddleware, barberController.list);
// Only admins can modify
barberRoutes.post('/', auth_middleware_1.authMiddleware, auth_middleware_1.adminMiddleware, barberController.create);
barberRoutes.put('/:id', auth_middleware_1.authMiddleware, auth_middleware_1.adminMiddleware, barberController.update);
barberRoutes.delete('/:id', auth_middleware_1.authMiddleware, auth_middleware_1.adminMiddleware, barberController.delete);
exports.default = barberRoutes;
//# sourceMappingURL=barber.routes.js.map