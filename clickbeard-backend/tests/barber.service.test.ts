import { describe, it, expect, beforeEach } from 'vitest';
import { BarberService } from '../src/services/barber.service';
import { mockPrisma } from './setup';

const barberService = new BarberService();

beforeEach(() => {
  Object.values(mockPrisma).forEach(model => {
    if (typeof model === 'object' && model !== null) {
      Object.values(model).forEach(fn => {
        if (fn && typeof fn.mockReset === 'function') fn.mockReset();
      });
    }
  });
});

describe('BarberService', () => {
  describe('create', () => {
    it('creates a barber with valid specialty IDs', async () => {
      mockPrisma.specialty.findMany.mockResolvedValue([
        { id: 1, name: 'Corte' },
        { id: 2, name: 'Barba' },
      ]);
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue({
        id: 10, email: 'ricardo@test.com', name: 'Ricardo', role: 'BARBER',
        password: 'hashed', createdAt: new Date(), updatedAt: new Date(),
      });
      mockPrisma.barber.create.mockResolvedValue({
        id: 1, name: 'Ricardo', age: 30, hiredAt: new Date('2022-01-01'),
        userId: 10,
        specialties: [{ id: 1, name: 'Corte' }, { id: 2, name: 'Barba' }],
        createdAt: new Date(), updatedAt: new Date(),
      });

      const result = await barberService.create('Ricardo', 30, '2022-01-01', [1, 2], 'ricardo@test.com', '123456');

      expect(result.name).toBe('Ricardo');
      expect(result.specialties).toHaveLength(2);
    });

    it('creates a barber with email and password', async () => {
      mockPrisma.specialty.findMany.mockResolvedValue([{ id: 1, name: 'Corte' }]);
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue({
        id: 10, email: 'barber@test.com', name: 'Barber', role: 'BARBER',
        password: 'hashed', createdAt: new Date(), updatedAt: new Date(),
      });
      mockPrisma.barber.create.mockResolvedValue({
        id: 1, name: 'Barber', age: 25, hiredAt: new Date('2023-01-01'),
        userId: 10,
        user: { id: 10, email: 'barber@test.com', role: 'BARBER' },
        specialties: [{ id: 1, name: 'Corte' }],
        createdAt: new Date(), updatedAt: new Date(),
      });

      const result = await barberService.create('Barber', 25, '2023-01-01', [1], 'barber@test.com', '123456');

      expect(mockPrisma.user.create).toHaveBeenCalled();
      expect(result.userId).toBe(10);
    });

    it('throws when email is already in use', async () => {
      mockPrisma.specialty.findMany.mockResolvedValue([{ id: 1, name: 'Corte' }]);
      mockPrisma.user.findUnique.mockResolvedValue({ id: 1 } as any);

      await expect(barberService.create('Barber', 25, '2023-01-01', [1], 'exists@test.com', '123456'))
        .rejects.toThrow('E-mail já está em uso');
    });

    it('throws when a specialty ID does not exist', async () => {
      mockPrisma.specialty.findMany.mockResolvedValue([{ id: 1 } as any]);

      await expect(barberService.create('Ricardo', 30, '2022-01-01', [1, 99]))
        .rejects.toThrow('Uma ou mais especialidades não encontradas');
    });
  });

  describe('list', () => {
    it('returns all active barbers with specialties and counts', async () => {
      mockPrisma.barber.findMany.mockResolvedValue([
        { id: 1, name: 'Ricardo', specialties: [], _count: { appointments: 5 } },
      ] as any);

      const result = await barberService.list();

      expect(mockPrisma.barber.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        include: {
          specialties: { where: { isActive: true } },
          _count: { select: { appointments: true } }
        }
      });
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Ricardo');
    });
  });

  describe('update', () => {
    it('updates barber name and specialties', async () => {
      mockPrisma.specialty.findMany.mockResolvedValue([{ id: 1, name: 'Corte' }]);
      mockPrisma.barber.update.mockResolvedValue({
        id: 1, name: 'Ricardo Atualizado', age: 31,
        specialties: [{ id: 1, name: 'Corte' }],
      } as any);

      const result = await barberService.update(1, { name: 'Ricardo Atualizado', age: 31, specialtyIds: [1] });

      expect(result.name).toBe('Ricardo Atualizado');
    });

    it('updates only age when no other fields provided', async () => {
      mockPrisma.barber.update.mockResolvedValue({ id: 1, name: 'Ricardo', age: 35 } as any);

      const result = await barberService.update(1, { age: 35 });

      expect(result.age).toBe(35);
      expect(mockPrisma.barber.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { age: 35 } })
      );
    });

    it('throws when a specialty ID does not exist', async () => {
      mockPrisma.specialty.findMany.mockResolvedValue([{ id: 1, name: 'Corte' }]);

      await expect(barberService.update(1, { specialtyIds: [1, 99] }))
        .rejects.toThrow('Uma ou mais especialidades não encontradas');
    });
  });

  describe('delete', () => {
    it('cancels future appointments and soft deletes the barber', async () => {
      mockPrisma.appointment.updateMany.mockResolvedValue({ count: 2 } as any);
      mockPrisma.barber.update.mockResolvedValue({} as any);

      await barberService.delete(1);

      const todayStr = new Date().toISOString().split('T')[0];
      
      expect(mockPrisma.appointment.updateMany).toHaveBeenCalledWith({ 
        where: { barberId: 1, date: { gte: todayStr }, status: 'CONFIRMED' },
        data: { status: 'CANCELLED' }
      });
      expect(mockPrisma.barber.update).toHaveBeenCalledWith({ 
        where: { id: 1 },
        data: { isActive: false }
      });
    });

    it('cancels zero appointments when barber has no future appointments', async () => {
      mockPrisma.appointment.updateMany.mockResolvedValue({ count: 0 } as any);
      mockPrisma.barber.update.mockResolvedValue({} as any);

      await barberService.delete(1);

      expect(mockPrisma.appointment.updateMany).toHaveBeenCalled();
      expect(mockPrisma.barber.update).toHaveBeenCalled();
    });
  });
});
