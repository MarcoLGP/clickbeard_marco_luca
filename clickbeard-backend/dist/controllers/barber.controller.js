"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BarberController = void 0;
const barber_service_1 = require("../services/barber.service");
const barberService = new barber_service_1.BarberService();
class BarberController {
    async create(req, res, next) {
        try {
            const { name, age, hiredAt, specialtyIds } = req.body;
            const barber = await barberService.create(name, age, hiredAt, specialtyIds);
            res.status(201).json(barber);
        }
        catch (err) {
            next(err);
        }
    }
    async list(req, res, next) {
        try {
            const barbers = await barberService.list();
            res.json(barbers);
        }
        catch (err) {
            next(err);
        }
    }
    async update(req, res, next) {
        try {
            const { id } = req.params;
            const barber = await barberService.update(Number(id), req.body);
            res.json(barber);
        }
        catch (err) {
            next(err);
        }
    }
    async delete(req, res, next) {
        try {
            const { id } = req.params;
            await barberService.delete(Number(id));
            res.status(204).send();
        }
        catch (err) {
            next(err);
        }
    }
}
exports.BarberController = BarberController;
//# sourceMappingURL=barber.controller.js.map