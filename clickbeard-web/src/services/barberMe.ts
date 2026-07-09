import api from './api';
import type { Specialty } from './specialties';

export interface BarberProfile {
  id: number;
  name: string;
  age: number;
  hiredAt: string;
  createdAt: string;
  updatedAt: string;
  specialties: Specialty[];
}

export async function getMyBarberProfile(): Promise<BarberProfile> {
  const { data } = await api.get('/barbers/me');
  return data;
}

export async function updateMySpecialties(specialtyIds: number[]): Promise<BarberProfile> {
  const { data } = await api.patch('/barbers/me/specialties', { specialtyIds });
  return data;
}
