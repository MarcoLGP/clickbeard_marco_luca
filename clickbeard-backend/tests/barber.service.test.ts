import { describe, it, expect, beforeEach } from 'vitest';
import { BarberService } from '../src/services/barber.service';
import { mockPrisma } from './setup';

const barberService = new BarberService();

beforeEach(() => {
  Object.values(mockPrisma).forEach(model =>
    Object.values(model).forEach(fn => fn.mockReset())
  );
});

describe('BarberService', () => {
  describe('create', () => {
    it('creates a barber with valid specialty IDs', async () => {
      mockPrisma.specialty.findMany.mockResolvedValue([
        { id: 1, name: 'Corte' },
        { id: 2, name: 'Barba' },
      ]);
      mockPrisma.barber.create.mockResolvedValue({
        id: 1, name: 'Ricardo', age: 30, hiredAt: new Date('2022-01-01'),
        specialties: [{ id: 1, name: 'Corte' }, { id: 2, name: 'Barba' }],
        createdAt: new Date(), updatedAt: new Date(),
      });

      const result = await barberService.create('Ricardo', 30, '2022-01-01', [1, 2]);

      expect(result.name).toBe('Ricardo');
      expect(result.specialties).toHaveLength(2);
    });

    it('throws when a specialty ID does not exist', async () => {
      mockPrisma.specialty.findMany.mockResolvedValue([{ id: 1 } as any]);

      await expect(barberService.create('Ricardo', 30, '2022-01-01', [1, 99]))
        .rejects.toThrow('One or more specialties not found');
    });
  });

  describe('list', () => {
    it('returns all barbers with specialties and counts', async () => {
      mockPrisma.barber.findMany.mockResolvedValue([
        { id: 1, name: 'Ricardo', specialties: [], _count: { appointments: 5 } },
      ] as any);

      const result = await barberService.list();

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Ricardo');
    });
  });

  describe('update', () => {
    it('updates barber name and specialties', async () => {
      mockPrisma.barber.update.mockResolvedValue({
        id: 1, name: 'Ricardo Atualizado', age: 31,
        specialties: [{ id: 1, name: 'Corte' }],
      } as any);

      const result = await barberService.update(1, { name: 'Ricardo Atualizado', age: 31, specialtyIds: [1] });

      expect(result.name).toBe('Ricardo Atualizado');
    });
  });

  describe('delete', () => {
    it('deletes appointments first, then the barber', async () => {
      mockPrisma.appointment.deleteMany.mockResolvedValue({ count: 2 });
      mockPrisma.barber.delete.mockResolvedValue({} as any);

      await barberService.delete(1);

      expect(mockPrisma.appointment.deleteMany).toHaveBeenCalledWith({ where: { barberId: 1 } });
      expect(mockPrisma.barber.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
  });
});
