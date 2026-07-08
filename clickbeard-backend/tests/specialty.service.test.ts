import { describe, it, expect, beforeEach } from 'vitest';
import { SpecialtyService } from '../src/services/specialty.service';
import { mockPrisma } from './setup';

const specialtyService = new SpecialtyService();

beforeEach(() => {
  Object.values(mockPrisma).forEach(model =>
    Object.values(model).forEach(fn => fn.mockReset())
  );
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

      await expect(specialtyService.create('Corte Clássico')).rejects.toThrow('Specialty already exists');
    });
  });

  describe('list', () => {
    it('returns all specialties with barber count', async () => {
      const specialties = [
        { id: 1, name: 'Corte', _count: { barbers: 2 } },
        { id: 2, name: 'Barba', _count: { barbers: 3 } },
      ];
      mockPrisma.specialty.findMany.mockResolvedValue(specialties as any);

      const result = await specialtyService.list();

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Corte');
    });
  });

  describe('update', () => {
    it('updates the specialty name', async () => {
      mockPrisma.specialty.update.mockResolvedValue({ id: 1, name: 'Novo Nome' });

      const result = await specialtyService.update(1, 'Novo Nome');

      expect(result.name).toBe('Novo Nome');
      expect(mockPrisma.specialty.update).toHaveBeenCalledWith({ where: { id: 1 }, data: { name: 'Novo Nome' } });
    });
  });

  describe('delete', () => {
    it('deletes the specialty', async () => {
      mockPrisma.specialty.delete.mockResolvedValue({} as any);

      await specialtyService.delete(1);

      expect(mockPrisma.specialty.delete).toHaveBeenCalledWith({ where: { id: 1 } });
    });
  });
});
