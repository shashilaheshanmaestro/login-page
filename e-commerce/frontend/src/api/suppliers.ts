import client from './client'
import type { Supplier } from '../types'

export const suppliersApi = {
  getAll: () =>
    client.get<Supplier[]>('/suppliers').then(r => r.data),

  getOne: (id: string) =>
    client.get<Supplier>(`/suppliers/${id}`).then(r => r.data),

  create: (data: Partial<Supplier>) =>
    client.post<Supplier>('/suppliers', data).then(r => r.data),

  update: (id: string, data: Partial<Supplier>) =>
    client.put<Supplier>(`/suppliers/${id}`, data).then(r => r.data),

  remove: (id: string) =>
    client.delete(`/suppliers/${id}`).then(r => r.data),
}
