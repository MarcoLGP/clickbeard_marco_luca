import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.appointment.deleteMany();
  await prisma.$executeRawUnsafe('DELETE FROM "_BarberToSpecialty"');
  await prisma.barber.deleteMany();
  await prisma.specialty.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  const adminPassword = await bcrypt.hash('admin123', 10);
  const clientPassword = await bcrypt.hash('client123', 10);
  const barberPassword = await bcrypt.hash('barber123', 10);

  const admin = await prisma.user.create({
    data: { email: 'admin@clickbeard.com', name: 'Administrador', password: adminPassword, role: 'ADMIN' },
  });

  const client = await prisma.user.create({
    data: { email: 'client@clickbeard.com', name: 'Marco Silva', password: clientPassword, role: 'CLIENT' },
  });

  const spec1 = await prisma.specialty.create({ data: { name: 'Corte Clássico' } });
  const spec2 = await prisma.specialty.create({ data: { name: 'Barba Tradicional' } });
  const spec3 = await prisma.specialty.create({ data: { name: 'Corte Degradê' } });
  const spec4 = await prisma.specialty.create({ data: { name: 'Hidratação Capilar' } });
  const spec5 = await prisma.specialty.create({ data: { name: 'Hot Towel Shave' } });

  const barb1User = await prisma.user.create({
    data: { email: 'ricardo@clickbeard.com', name: 'Ricardo Barbosa', password: barberPassword, role: 'BARBER' },
  });
  const barb1 = await prisma.barber.create({
    data: { name: 'Ricardo Barbosa', age: 34, hiredAt: new Date('2021-03-15'), userId: barb1User.id, specialties: { connect: [{ id: spec1.id }, { id: spec2.id }] } },
  });

  const barb2User = await prisma.user.create({
    data: { email: 'felipe@clickbeard.com', name: 'Felipe Santos', password: barberPassword, role: 'BARBER' },
  });
  const barb2 = await prisma.barber.create({
    data: { name: 'Felipe Santos', age: 28, hiredAt: new Date('2022-07-01'), userId: barb2User.id, specialties: { connect: [{ id: spec3.id }, { id: spec4.id }] } },
  });

  const barb3User = await prisma.user.create({
    data: { email: 'andre@clickbeard.com', name: 'André Oliveira', password: barberPassword, role: 'BARBER' },
  });
  const barb3 = await prisma.barber.create({
    data: { name: 'André Oliveira', age: 41, hiredAt: new Date('2020-01-10'), userId: barb3User.id, specialties: { connect: [{ id: spec1.id }, { id: spec2.id }, { id: spec5.id }] } },
  });

  const barb4User = await prisma.user.create({
    data: { email: 'lucas@clickbeard.com', name: 'Lucas Costa', password: barberPassword, role: 'BARBER' },
  });
  const barb4 = await prisma.barber.create({
    data: { name: 'Lucas Costa', age: 26, hiredAt: new Date('2023-02-20'), userId: barb4User.id, specialties: { connect: [{ id: spec3.id }, { id: spec4.id }, { id: spec2.id }] } },
  });

  const today = new Date();
  const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const t2 = new Date(today); t2.setDate(today.getDate() + 1);
  const t3 = new Date(today); t3.setDate(today.getDate() + 2);

  await prisma.appointment.create({ data: { clientId: client.id, barberId: barb1.id, specialtyId: spec1.id, date: fmt(today), time: '09:00' } });
  await prisma.appointment.create({ data: { clientId: client.id, barberId: barb2.id, specialtyId: spec3.id, date: fmt(t2), time: '14:30' } });
  await prisma.appointment.create({ data: { clientId: client.id, barberId: barb3.id, specialtyId: spec5.id, date: fmt(t3), time: '11:00' } });

  console.log({ admin: admin.id, client: client.id, barbers: 4, specialties: 5 });
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1); });
