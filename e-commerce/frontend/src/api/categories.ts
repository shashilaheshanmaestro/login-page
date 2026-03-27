import client from './client'
import type { Category } from '../types'

export const categoriesApi = {
  getAll: () =>
    client.get<Category[]>('/categories').then(r => r.data),

  getOne: (id: string) =>
    client.get<Category>(`/categories/${id}`).then(r => r.data),

  create: (data: { name: string; description?: string }) =>
    client.post<Category>('/categories', data).then(r => r.data),

  update: (id: string, data: { name?: string; description?: string }) =>
    client.put<Category>(`/categories/${id}`, data).then(r => r.data),

  remove: (id: string) =>
    client.delete(`/categories/${id}`).then(r => r.data),
}
