"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpecialtyController = void 0;
const specialty_service_1 = require("../services/specialty.service");
const specialtyService = new specialty_service_1.SpecialtyService();
class SpecialtyController {
    async create(req, res, next) {
        try {
            const { name } = req.body;
            const specialty = await specialtyService.create(name);
            res.status(201).json(specialty);
        }
        catch (err) {
            next(err);
        }
    }
    async list(req, res, next) {
        try {
            const specialties = await specialtyService.list();
            res.json(specialties);
        }
        catch (err) {
            next(err);
        }
    }
    async update(req, res, next) {
        try {
            const { id } = req.params;
            const { name } = req.body;
            const specialty = await specialtyService.update(Number(id), name);
            res.json(specialty);
        }
        catch (err) {
            next(err);
        }
    }
    async delete(req, res, next) {
        try {
            const { id } = req.params;
            await specialtyService.delete(Number(id));
            res.status(204).send();
        }
        catch (err) {
            next(err);
        }
    }
}
exports.SpecialtyController = SpecialtyController;
//# sourceMappingURL=specialty.controller.js.map