"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BarberService = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const error_middleware_1 = require("../middlewares/error.middleware");
class BarberService {
    async create(name, age, hiredAt, specialtyIds) {
        // Check if specialties exist
        const specialties = await prisma_1.default.specialty.findMany({
            where: { id: { in: specialtyIds } }
        });
        if (specialties.length !== specialtyIds.length) {
            throw new error_middleware_1.AppError('Uma ou mais especialidades não encontradas');
        }
        return prisma_1.default.barber.create({
            data: {
                name,
                age,
                hiredAt: new Date(hiredAt),
                specialties: {
                    connect: specialtyIds.map(id => ({ id }))
                }
            },
            include: {
                specialties: true
            }
        });
    }
    async list() {
        return prisma_1.default.barber.findMany({
            where: { isActive: true },
            include: {
                specialties: true,
                _count: { select: { appointments: true } }
            }
        });
    }
    async update(id, data) {
        const updateData = {};
        if (data.name !== undefined)
            updateData.name = data.name;
        if (data.age !== undefined)
            updateData.age = data.age;
        if (data.hiredAt !== undefined)
            updateData.hiredAt = new Date(data.hiredAt);
        if (data.specialtyIds !== undefined) {
            const specialties = await prisma_1.default.specialty.findMany({
                where: { id: { in: data.specialtyIds } }
            });
            if (specialties.length !== data.specialtyIds.length) {
                throw new error_middleware_1.AppError('Uma ou mais especialidades não encontradas');
            }
            updateData.specialties = {
                set: data.specialtyIds.map(sid => ({ id: sid }))
            };
        }
        return prisma_1.default.barber.update({
            where: { id },
            data: updateData,
            include: { specialties: true }
        });
    }
    async delete(id) {
        const today = new Date();
        const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        await prisma_1.default.appointment.updateMany({
            where: {
                barberId: id,
                date: { gte: todayStr },
                status: 'CONFIRMED'
            },
            data: { status: 'CANCELLED' }
        });
        return prisma_1.default.barber.update({
            where: { id },
            data: { isActive: false }
        });
    }
}
exports.BarberService = BarberService;
//# sourceMappingURL=barber.service.js.map