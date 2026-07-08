import prisma from '../utils/prisma';
import { AppError } from '../middlewares/error.middleware';

export class BarberService {
  async create(name: string, age: number, hiredAt: string, specialtyIds: number[]) {
    // Check if specialties exist
    const specialties = await prisma.specialty.findMany({
      where: { id: { in: specialtyIds } }
    });

    if (specialties.length !== specialtyIds.length) {
      throw new AppError('One or more specialties not found');
    }

    return prisma.barber.create({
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
    return prisma.barber.findMany({
      include: {
        specialties: true,
        _count: { select: { appointments: true } }
      }
    });
  }

  async update(id: number, data: { name?: string; age?: number; hiredAt?: string; specialtyIds?: number[] }) {
    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.age) updateData.age = data.age;
    if (data.hiredAt) updateData.hiredAt = new Date(data.hiredAt);
    
    if (data.specialtyIds) {
      updateData.specialties = {
        set: data.specialtyIds.map(sid => ({ id: sid }))
      };
    }

    return prisma.barber.update({
      where: { id },
      data: updateData,
      include: { specialties: true }
    });
  }

  async delete(id: number) {
    await prisma.appointment.deleteMany({
      where: { barberId: id }
    });
    return prisma.barber.delete({
      where: { id }
    });
  }
}
