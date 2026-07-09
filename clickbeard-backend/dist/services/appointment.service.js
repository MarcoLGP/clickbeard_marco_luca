"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentService = void 0;
const prisma_1 = __importDefault(require("../utils/prisma"));
const error_middleware_1 = require("../middlewares/error.middleware");
class AppointmentService {
    async create(clientId, barberId, specialtyId, date, time) {
        // Basic time validation (8h to 18h, 30 min increments could be checked here)
        const [hour, minute] = time.split(':').map(Number);
        if (hour === undefined || minute === undefined || hour < 8 || hour > 18 || (hour === 18 && minute > 0)) {
            throw new error_middleware_1.AppError('Agendamentos devem ser entre 08:00 e 18:00');
        }
        // Check if client already has an appointment at this same time
        const clientConflict = await prisma_1.default.appointment.findFirst({
            where: {
                clientId,
                date,
                time,
                status: 'CONFIRMED'
            }
        });
        if (clientConflict) {
            throw new error_middleware_1.AppError('Você já possui um agendamento neste horário');
        }
        // Check if barber is available
        const barberConflict = await prisma_1.default.appointment.findFirst({
            where: {
                barberId,
                date,
                time,
                status: 'CONFIRMED'
            }
        });
        if (barberConflict) {
            throw new error_middleware_1.AppError('Barbeiro já possui agendamento neste horário');
        }
        return prisma_1.default.appointment.create({
            data: {
                clientId,
                barberId,
                specialtyId,
                date,
                time,
            },
            include: {
                barber: true,
                specialty: true
            }
        });
    }
    async listForClient(clientId) {
        return prisma_1.default.appointment.findMany({
            where: { clientId },
            include: {
                barber: true,
                specialty: true
            },
            orderBy: [
                { date: 'asc' },
                { time: 'asc' }
            ]
        });
    }
    async listForAdmin() {
        // Simplification: admin sees all appointments, ordered by date/time
        return prisma_1.default.appointment.findMany({
            include: {
                client: { select: { id: true, name: true, email: true } },
                barber: true,
                specialty: true
            },
            orderBy: [
                { date: 'asc' },
                { time: 'asc' }
            ]
        });
    }
    async getBarberSlots(barberId, date) {
        const appointments = await prisma_1.default.appointment.findMany({
            where: {
                barberId,
                date,
                status: 'CONFIRMED'
            },
            select: { time: true }
        });
        return appointments.map(a => a.time);
    }
    async cancel(appointmentId, clientId, isAdmin) {
        const appointment = await prisma_1.default.appointment.findUnique({
            where: { id: appointmentId }
        });
        if (!appointment) {
            throw new error_middleware_1.AppError('Agendamento não encontrado', 404);
        }
        if (!isAdmin && appointment.clientId !== clientId) {
            throw new error_middleware_1.AppError('Você só pode cancelar seus próprios agendamentos', 403);
        }
        if (appointment.status === 'CANCELLED') {
            throw new error_middleware_1.AppError('Agendamento já está cancelado');
        }
        // Business Rule: Client can only cancel up to 2 hours before
        if (!isAdmin) {
            const apptDate = new Date(`${appointment.date}T${appointment.time}:00`);
            const now = new Date();
            const diffMs = apptDate.getTime() - now.getTime();
            const diffHours = diffMs / (1000 * 60 * 60);
            if (diffHours < 2) {
                throw new error_middleware_1.AppError('Cancelamento permitido apenas com até 2 horas de antecedência');
            }
        }
        return prisma_1.default.appointment.update({
            where: { id: appointmentId },
            data: { status: 'CANCELLED' }
        });
    }
}
exports.AppointmentService = AppointmentService;
//# sourceMappingURL=appointment.service.js.map