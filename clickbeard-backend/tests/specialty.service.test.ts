import { describe, it, expect, beforeEach } from 'vitest';
import { SpecialtyService } from '../src/services/specialty.service';
import { mockPrisma } from './setup';

const specialtyService = new SpecialtyService();

beforeEach(() => {
  Object.values(mockPrisma).forEach(model => {
    if (typeof model === 'object' && model !== null) {
      Object.values(model).forEach(fn => {
        if (fn && typeof fn.mockReset === 'function') fn.mockReset();
      });
    }
  });
});

describe('SpecialtyService', () => {
  describe('create', () => {
    it('creates a specialty when name is not taken', async () => {
      mockPrisma.specialty.findFirst.mockResolvedValue(null);
      mockPrisma.specialty.create.mockResolvedValue({ id: 1, name: 'Corte Clássico', createdAt: new Date(), updatedAt: new Date() });

      const result = await specialtyService.create('Corte Clássico');

      expect(result.name).toBe('Corte Clássico');
      expect(mockPrisma.specialty.create).toHaveBeenCalledWith({ data: { name: 'Corte Clássico' } });
    });

    it('throws when specialty already exists', async () => {
      mockPrisma.specialty.findFirst.mockResolvedValue({ id: 1 } as any);

      await expect(specialtyService.create('Corte Clássico')).rejects.toThrow('Especialidade já existe');
    });
  });

  describe('list', () => {
    it('returns only active specialties with barber count', async () => {
      const specialties = [
        { id: 1, name: 'Corte', _count: { barbers: 2 } },
        { id: 2, name: 'Barba', _count: { barbers: 3 } },
      ];
      mockPrisma.specialty.findMany.mockResolvedValue(specialties as any);

      const result = await specialtyService.list();

      expect(mockPrisma.specialty.findMany).toHaveBeenCalledWith({
        where: { isActive: true },
        include: { _count: { select: { barbers: true } } }
      });
      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Corte');
    });
  });

  describe('update', () => {
    it('updates the specialty name', async () => {
      mockPrisma.specialty.findFirst.mockResolvedValue(null);
      mockPrisma.specialty.update.mockResolvedValue({ id: 1, name: 'Novo Nome' } as any);

      const result = await specialtyService.update(1, 'Novo Nome');

      expect(result.name).toBe('Novo Nome');
      expect(mockPrisma.specialty.update).toHaveBeenCalledWith({ where: { id: 1 }, data: { name: 'Novo Nome' } });
    });

    it('throws when the new name already exists on another specialty', async () => {
      mockPrisma.specialty.findFirst.mockResolvedValue({ id: 2, name: 'Novo Nome' } as any);

      await expect(specialtyService.update(1, 'Novo Nome'))
        .rejects.toThrow('Especialidade já existe');
    });
  });

  describe('delete', () => {
    it('cancels future appointments and soft deletes the specialty', async () => {
      mockPrisma.appointment.updateMany.mockResolvedValue({ count: 2 } as any);
      mockPrisma.specialty.update.mockResolvedValue({ id: 1, name: 'Corte', isActive: false } as any);

      await specialtyService.delete(1);

      const todayStr = new Date().toISOString().split('T')[0];

      expect(mockPrisma.appointment.updateMany).toHaveBeenCalledWith({
        where: { specialtyId: 1, date: { gte: todayStr }, status: 'CONFIRMED' },
        data: { status: 'CANCELLED' }
      });
      expect(mockPrisma.specialty.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { isActive: false }
      });
    });

    it('cancels zero appointments when specialty has no future appointments', async () => {
      mockPrisma.appointment.updateMany.mockResolvedValue({ count: 0 } as any);
      mockPrisma.specialty.update.mockResolvedValue({ id: 1, isActive: false } as any);

      await specialtyService.delete(1);

      expect(mockPrisma.appointment.updateMany).toHaveBeenCalled();
      expect(mockPrisma.specialty.update).toHaveBeenCalled();
    });
  });
});
