import prisma from '../utils/prisma';
import { AppError } from '../middlewares/error.middleware';

export class AppointmentService {
  async create(clientId: number, barberId: number, specialtyId: number, date: string, time: string) {
    // Basic time validation (8h to 18h, 30 min increments could be checked here)
    const [hour, minute] = time.split(':').map(Number);
    if (hour === undefined || minute === undefined || hour < 8 || hour > 18 || (hour === 18 && minute > 0)) {
      throw new AppError('Appointments must be between 08:00 and 18:00');
    }

    // Check if client already has an appointment at this same time
    const clientConflict = await prisma.appointment.findFirst({
      where: {
        clientId,
        date,
        time,
        status: 'CONFIRMED'
      }
    });

    if (clientConflict) {
      throw new AppError('Você já possui um agendamento neste horário');
    }

    // Check if barber is available
    const barberConflict = await prisma.appointment.findFirst({
      where: {
        barberId,
        date,
        time,
        status: 'CONFIRMED'
      }
    });

    if (barberConflict) {
      throw new AppError('Barbeiro já possui agendamento neste horário');
    }

    return prisma.appointment.create({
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

  async listForClient(clientId: number) {
    return prisma.appointment.findMany({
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
    return prisma.appointment.findMany({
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

  async getBarberSlots(barberId: number, date: string): Promise<string[]> {
    const appointments = await prisma.appointment.findMany({
      where: {
        barberId,
        date,
        status: 'CONFIRMED'
      },
      select: { time: true }
    });
    return appointments.map(a => a.time);
  }

  async cancel(appointmentId: number, clientId: number, isAdmin: boolean) {
    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId }
    });

    if (!appointment) {
      throw new AppError('Appointment not found', 404);
    }

    if (!isAdmin && appointment.clientId !== clientId) {
      throw new AppError('You can only cancel your own appointments', 403);
    }

    if (appointment.status === 'CANCELLED') {
      throw new AppError('Appointment is already cancelled');
    }

    // Business Rule: Client can only cancel up to 2 hours before
    if (!isAdmin) {
      const apptDate = new Date(`${appointment.date}T${appointment.time}:00`);
      const now = new Date();
      const diffMs = apptDate.getTime() - now.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);

      if (diffHours < 2) {
        throw new AppError('Appointments can only be cancelled up to 2 hours in advance');
      }
    }

    return prisma.appointment.update({
      where: { id: appointmentId },
      data: { status: 'CANCELLED' }
    });
  }
}
