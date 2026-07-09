import api from './api';

export interface Specialty {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
  isActive?: boolean;
  _count?: { barbers: number };
}

export async function listSpecialties(): Promise<Specialty[]> {
  const { data } = await api.get('/specialties');
  return data;
}

export async function createSpecialty(name: string): Promise<Specialty> {
  const { data } = await api.post('/specialties', { name });
  return data;
}

export async function updateSpecialty(id: number, name: string): Promise<Specialty> {
  const { data } = await api.put(`/specialties/${id}`, { name });
  return data;
}

export async function deleteSpecialty(id: number): Promise<void> {
  await api.delete(`/specialties/${id}`);
}
