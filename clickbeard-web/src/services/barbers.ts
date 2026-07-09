import api from './api';
import type { Specialty } from './specialties';

export interface Barber {
  id: number;
  name: string;
  age: number;
  hiredAt: string;
  createdAt: string;
  updatedAt: string;
  specialties: Specialty[];
  user?: { id: number; email: string; role: string };
  _count?: { appointments: number };
}

export async function listBarbers(): Promise<Barber[]> {
  const { data } = await api.get('/barbers');
  return data;
}

export async function createBarber(data: {
  name: string;
  age: number;
  hiredAt: string;
  specialtyIds: number[];
  email?: string;
  password?: string;
}): Promise<Barber> {
  const { data: res } = await api.post('/barbers', data);
  return res;
}

export async function updateBarber(id: number, data: {
  name?: string;
  age?: number;
  hiredAt?: string;
  specialtyIds?: number[];
}): Promise<Barber> {
  const { data: res } = await api.put(`/barbers/${id}`, data);
  return res;
}

export async function deleteBarber(id: number): Promise<void> {
  await api.delete(`/barbers/${id}`);
}
