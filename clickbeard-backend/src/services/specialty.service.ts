import prisma from '../utils/prisma';
import { AppError } from '../middlewares/error.middleware';

export class SpecialtyService {
  async create(name: string) {
    const exists = await prisma.specialty.findFirst({ where: { name } });
    if (exists) {
      throw new AppError('Specialty already exists');
    }

    return prisma.specialty.create({
      data: { name }
    });
  }

  async list() {
    return prisma.specialty.findMany({
      include: {
        _count: { select: { barbers: true } }
      }
    });
  }

  async update(id: number, name: string) {
    return prisma.specialty.update({
      where: { id },
      data: { name }
    });
  }

  async delete(id: number) {
    return prisma.specialty.delete({
      where: { id }
    });
  }
}
