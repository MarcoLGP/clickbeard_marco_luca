import prisma from '../utils/prisma';
import { AppError } from '../middlewares/error.middleware';
import bcrypt from 'bcrypt';

export class BarberService {
  async create(name: string, age: number, hiredAt: string, specialtyIds: number[], email: string, password: string) {
    const specialties = await prisma.specialty.findMany({
      where: { id: { in: specialtyIds } }
    });

    if (specialties.length !== specialtyIds.length) {
      throw new AppError('Uma ou mais especialidades não encontradas');
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError('E-mail já está em uso');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, name, password: hashedPassword, role: 'BARBER' }
    });

    return prisma.barber.create({
      data: {
        name,
        age,
        hiredAt: new Date(hiredAt),
        userId: user.id,
        specialties: {
          connect: specialtyIds.map(id => ({ id }))
        }
      },
      include: {
        user: { select: { id: true, email: true, role: true } },
        specialties: { where: { isActive: true } }
      }
    });
  }

  async list() {
    return prisma.barber.findMany({
      where: { isActive: true },
      include: {
        specialties: { where: { isActive: true } },
        _count: { select: { appointments: true } }
      }
    });
  }

  async update(id: number, data: { name?: string; age?: number; hiredAt?: string; specialtyIds?: number[] }) {
    const updateData: any = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.age !== undefined) updateData.age = data.age;
    if (data.hiredAt !== undefined) updateData.hiredAt = new Date(data.hiredAt);

    if (data.specialtyIds !== undefined) {
      const specialties = await prisma.specialty.findMany({
        where: { id: { in: data.specialtyIds } }
      });

      if (specialties.length !== data.specialtyIds.length) {
        throw new AppError('Uma ou mais especialidades não encontradas');
      }

      updateData.specialties = {
        set: data.specialtyIds.map(sid => ({ id: sid }))
      };
    }

    return prisma.barber.update({
      where: { id },
      data: updateData,
      include: { user: { select: { id: true, email: true, role: true } }, specialties: { where: { isActive: true } } }
    });
  }

  async findByUserId(userId: number) {
    return prisma.barber.findUnique({
      where: { userId },
      include: {
        specialties: { where: { isActive: true } }
      }
    });
  }

  async updateSpecialties(id: number, specialtyIds: number[]) {
    const specialties = await prisma.specialty.findMany({
      where: { id: { in: specialtyIds }, isActive: true }
    });

    if (specialties.length !== specialtyIds.length) {
      throw new AppError('Uma ou mais especialidades não encontradas');
    }

    return prisma.barber.update({
      where: { id },
      data: {
        specialties: { set: specialtyIds.map(sid => ({ id: sid })) }
      },
      include: { specialties: { where: { isActive: true } } }
    });
  }

  async delete(id: number) {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    await prisma.appointment.updateMany({
      where: {
        barberId: id,
        date: { gte: todayStr },
        status: 'CONFIRMED'
      },
      data: { status: 'CANCELLED' }
    });
    return prisma.barber.update({
      where: { id },
      data: { isActive: false }
    });
  }
}
