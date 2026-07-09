"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentController = void 0;
const appointment_service_1 = require("../services/appointment.service");
const appointmentService = new appointment_service_1.AppointmentService();
class AppointmentController {
    async create(req, res, next) {
        try {
            const clientId = req.user.id;
            const { barberId, specialtyId, date, time } = req.body;
            const appointment = await appointmentService.create(clientId, barberId, specialtyId, date, time);
            res.status(201).json(appointment);
        }
        catch (err) {
            next(err);
        }
    }
    async list(req, res, next) {
        try {
            const user = req.user;
            if (user.role === 'ADMIN') {
                const appts = await appointmentService.listForAdmin();
                res.json(appts);
            }
            else {
                const appts = await appointmentService.listForClient(user.id);
                res.json(appts);
            }
        }
        catch (err) {
            next(err);
        }
    }
    async getBarberSlots(req, res, next) {
        try {
            const barberId = Number(req.params.barberId);
            const date = req.query.date;
            if (!barberId || !date) {
                res.status(400).json({ message: 'barberId e data são obrigatórios' });
                return;
            }
            const slots = await appointmentService.getBarberSlots(barberId, date);
            res.json(slots);
        }
        catch (err) {
            next(err);
        }
    }
    async cancel(req, res, next) {
        try {
            const { id } = req.params;
            const user = req.user;
            await appointmentService.cancel(Number(id), user.id, user.role === 'ADMIN');
            res.status(204).send();
        }
        catch (err) {
            next(err);
        }
    }
}
exports.AppointmentController = AppointmentController;
//# sourceMappingURL=appointment.controller.js.map