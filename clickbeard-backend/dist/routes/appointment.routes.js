"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const appointment_controller_1 = require("../controllers/appointment.controller");
const auth_middleware_1 = require("../middlewares/auth.middleware");
const appointmentRoutes = (0, express_1.Router)();
const appointmentController = new appointment_controller_1.AppointmentController();
// All appointment routes require authentication
appointmentRoutes.use(auth_middleware_1.authMiddleware);
appointmentRoutes.post('/', appointmentController.create);
appointmentRoutes.get('/', appointmentController.list);
appointmentRoutes.get('/barber/:barberId/slots', appointmentController.getBarberSlots);
appointmentRoutes.delete('/:id', appointmentController.cancel);
exports.default = appointmentRoutes;
//# sourceMappingURL=appointment.routes.js.map