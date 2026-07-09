import prisma from '../utils/prisma';
import { AppError } from '../middlewares/error.middleware';

export class SpecialtyService {
  async create(name: string) {
    const exists = await prisma.specialty.findFirst({ where: { name } });
    if (exists) {
      throw new AppError('Especialidade já existe');
    }

    return prisma.specialty.create({
      data: { name }
    });
  }

  async list() {
    return prisma.specialty.findMany({
      where: { isActive: true },
      include: {
        _count: { select: { barbers: true } }
      }
    });
  }

  async update(id: number, name: string) {
    const exists = await prisma.specialty.findFirst({ where: { name, NOT: { id } } });
    if (exists) {
      throw new AppError('Especialidade já existe');
    }

    return prisma.specialty.update({
      where: { id },
      data: { name }
    });
  }

  async delete(id: number) {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    await prisma.appointment.updateMany({
      where: {
        specialtyId: id,
        date: { gte: todayStr },
        status: 'CONFIRMED'
      },
      data: { status: 'CANCELLED' }
    });
    return prisma.specialty.update({
      where: { id },
      data: { isActive: false }
    });
  }
}
