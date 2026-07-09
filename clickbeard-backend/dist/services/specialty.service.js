"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpecialtyService = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const error_middleware_1 = require("../middlewares/error.middleware");
class SpecialtyService {
    async create(name) {
        const exists = await prisma_1.default.specialty.findFirst({ where: { name } });
        if (exists) {
            throw new error_middleware_1.AppError('Especialidade já existe');
        }
        return prisma_1.default.specialty.create({
            data: { name }
        });
    }
    async list() {
        return prisma_1.default.specialty.findMany({
            where: { isActive: true },
            include: {
                _count: { select: { barbers: true } }
            }
        });
    }
    async update(id, name) {
        const exists = await prisma_1.default.specialty.findFirst({ where: { name, NOT: { id } } });
        if (exists) {
            throw new error_middleware_1.AppError('Especialidade já existe');
        }
        return prisma_1.default.specialty.update({
            where: { id },
            data: { name }
        });
    }
    async delete(id) {
        const today = new Date();
        const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        await prisma_1.default.appointment.updateMany({
            where: {
                specialtyId: id,
                date: { gte: todayStr },
                status: 'CONFIRMED'
            },
            data: { status: 'CANCELLED' }
        });
        return prisma_1.default.specialty.update({
            where: { id },
            data: { isActive: false }
        });
    }
}
exports.SpecialtyService = SpecialtyService;
//# sourceMappingURL=specialty.service.js.map