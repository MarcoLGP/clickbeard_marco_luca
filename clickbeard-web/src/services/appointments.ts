import api from './api';
import type { Barber } from './barbers';
import type { Specialty } from './specialties';

export interface Appointment {
  id: number;
  clientId: number;
  barberId: number;
  specialtyId: number;
  date: string;
  time: string;
  status: 'CONFIRMED' | 'CANCELLED';
  createdAt: string;
  updatedAt: string;
  barber: Barber;
  specialty: Specialty;
  client?: { id: number; name: string; email: string };
}

export async function listAppointments(): Promise<Appointment[]> {
  const { data } = await api.get('/appointments');
  return data;
}

export async function createAppointment(data: {
  barberId: number;
  specialtyId: number;
  date: string;
  time: string;
}): Promise<Appointment> {
  const { data: res } = await api.post('/appointments', data);
  return res;
}

export async function cancelAppointment(id: number): Promise<void> {
  await api.delete(`/appointments/${id}`);
}

export async function getBarberSlots(barberId: number, date: string): Promise<string[]> {
  const { data } = await api.get(`/appointments/barber/${barberId}/slots`, { params: { date } });
  return data;
}
