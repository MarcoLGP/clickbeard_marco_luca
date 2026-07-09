import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AppointmentService } from '../src/services/appointment.service';
import { mockPrisma } from './setup';

const appointmentService = new AppointmentService();

beforeEach(() => {
  Object.values(mockPrisma).forEach(model => {
    if (typeof model === 'object' && model !== null) {
      Object.values(model).forEach(fn => {
        if (fn && typeof fn.mockReset === 'function') fn.mockReset();
      });
    }
  });
});

const mockAppointment = {
  id: 1, clientId: 1, barberId: 1, specialtyId: 1,
  date: '2026-07-10', time: '10:00', status: 'CONFIRMED',
  barber: { id: 1, name: 'Ricardo' },
  specialty: { id: 1, name: 'Corte' },
  client: { id: 1, name: 'Marco', email: 'marco@test.com' },
  createdAt: new Date(), updatedAt: new Date(),
};

describe('AppointmentService', () => {
  describe('create', () => {
    it('creates appointment when no conflicts exist', async () => {
      mockPrisma.appointment.findFirst
        .mockResolvedValueOnce(null) // no client conflict
        .mockResolvedValueOnce(null); // no barber conflict
      mockPrisma.appointment.create.mockResolvedValue(mockAppointment as any);

      const result = await appointmentService.create(1, 1, 1, '2026-07-10', '10:00');

      expect(result.status).toBe('CONFIRMED');
    });

    it('throws if client already has appointment at same time', async () => {
      mockPrisma.appointment.findFirst
        .mockResolvedValueOnce({ id: 99 } as any); // client conflict

      await expect(appointmentService.create(1, 1, 1, '2026-07-10', '10:00'))
        .rejects.toThrow('Você já possui um agendamento neste horário');
    });

    it('throws if barber is already booked at that time', async () => {
      mockPrisma.appointment.findFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ id: 98 } as any); // barber conflict

      await expect(appointmentService.create(1, 1, 1, '2026-07-10', '10:00'))
        .rejects.toThrow('Barbeiro já possui agendamento neste horário');
    });

    it('throws if time is outside 08:00-18:00', async () => {
      await expect(appointmentService.create(1, 1, 1, '2026-07-10', '19:00'))
        .rejects.toThrow('Agendamentos devem ser entre 08:00 e 18:00');
    });

    it('accepts appointment at 08:00 (boundary)', async () => {
      mockPrisma.appointment.findFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null);
      mockPrisma.appointment.create.mockResolvedValue(mockAppointment as any);

      const result = await appointmentService.create(1, 1, 1, '2026-07-10', '08:00');

      expect(result.status).toBe('CONFIRMED');
    });

    it('accepts appointment at 18:00 (boundary)', async () => {
      mockPrisma.appointment.findFirst
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null);
      mockPrisma.appointment.create.mockResolvedValue(mockAppointment as any);

      const result = await appointmentService.create(1, 1, 1, '2026-07-10', '18:00');

      expect(result.status).toBe('CONFIRMED');
    });

    it('rejects appointment at 07:59', async () => {
      await expect(appointmentService.create(1, 1, 1, '2026-07-10', '07:59'))
        .rejects.toThrow('Agendamentos devem ser entre 08:00 e 18:00');
    });

    it('rejects appointment at 18:01', async () => {
      await expect(appointmentService.create(1, 1, 1, '2026-07-10', '18:01'))
        .rejects.toThrow('Agendamentos devem ser entre 08:00 e 18:00');
    });
  });

  describe('listForClient', () => {
    it('returns appointments for the given client', async () => {
      mockPrisma.appointment.findMany.mockResolvedValue([mockAppointment] as any);

      const result = await appointmentService.listForClient(1);

      expect(result).toHaveLength(1);
      expect(mockPrisma.appointment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { clientId: 1 } })
      );
    });
  });

  describe('listForAdmin', () => {
    it('returns all appointments with client info', async () => {
      mockPrisma.appointment.findMany.mockResolvedValue([mockAppointment] as any);

      const result = await appointmentService.listForAdmin();

      expect(result).toHaveLength(1);
      expect(result[0].client?.name).toBe('Marco');
    });
  });

  describe('getBarberSlots', () => {
    it('returns occupied time slots for a barber on a given date', async () => {
      mockPrisma.appointment.findMany.mockResolvedValue([
        { time: '10:00' },
        { time: '14:30' },
      ] as any);

      const result = await appointmentService.getBarberSlots(1, '2026-07-10');

      expect(result).toEqual(['10:00', '14:30']);
      expect(mockPrisma.appointment.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { barberId: 1, date: '2026-07-10', status: 'CONFIRMED' },
          select: { time: true }
        })
      );
    });

    it('returns empty array when barber has no appointments', async () => {
      mockPrisma.appointment.findMany.mockResolvedValue([]);

      const result = await appointmentService.getBarberSlots(1, '2026-07-10');

      expect(result).toEqual([]);
    });
  });

  describe('cancel', () => {
    it('cancels own appointment within allowed window', async () => {
      const futureDate = new Date();
      futureDate.setHours(futureDate.getHours() + 5);
      const futureStr = futureDate.toISOString().split('T')[0];
      const futureTime = `${String(futureDate.getHours()).padStart(2, '0')}:${String(futureDate.getMinutes()).padStart(2, '0')}`;

      mockPrisma.appointment.findUnique.mockResolvedValue({
        ...mockAppointment, date: futureStr, time: futureTime,
      });
      mockPrisma.appointment.update.mockResolvedValue({ ...mockAppointment, status: 'CANCELLED' } as any);

      const result = await appointmentService.cancel(1, 1, false);

      expect(result.status).toBe('CANCELLED');
    });

    it('allows admin to cancel any appointment', async () => {
      mockPrisma.appointment.findUnique.mockResolvedValue(mockAppointment as any);
      mockPrisma.appointment.update.mockResolvedValue({ ...mockAppointment, status: 'CANCELLED' } as any);

      const result = await appointmentService.cancel(1, 999, true);

      expect(result.status).toBe('CANCELLED');
    });

    it('throws when appointment not found', async () => {
      mockPrisma.appointment.findUnique.mockResolvedValue(null);

      await expect(appointmentService.cancel(999, 1, false))
        .rejects.toThrow('Agendamento não encontrado');
    });

    it('throws when trying to cancel another clients appointment', async () => {
      mockPrisma.appointment.findUnique.mockResolvedValue(mockAppointment as any);

      await expect(appointmentService.cancel(1, 2, false))
        .rejects.toThrow('Você só pode cancelar seus próprios agendamentos');
    });

    it('throws when appointment is already cancelled', async () => {
      mockPrisma.appointment.findUnique.mockResolvedValue({ ...mockAppointment, status: 'CANCELLED' } as any);

      await expect(appointmentService.cancel(1, 1, false))
        .rejects.toThrow('Agendamento já está cancelado');
    });

    it('throws when trying to cancel less than 2 hours before appointment', async () => {
      const nearFutureDate = new Date();
      nearFutureDate.setHours(nearFutureDate.getHours() + 1); // Apenas 1 hora de antecedência
      const futureStr = nearFutureDate.toISOString().split('T')[0];
      const futureTime = `${String(nearFutureDate.getHours()).padStart(2, '0')}:${String(nearFutureDate.getMinutes()).padStart(2, '0')}`;

      mockPrisma.appointment.findUnique.mockResolvedValue({
        ...mockAppointment, date: futureStr, time: futureTime, status: 'CONFIRMED'
      } as any);

      await expect(appointmentService.cancel(1, 1, false))
        .rejects.toThrow('Cancelamento permitido apenas com até 2 horas de antecedência');
    });
  });
});
