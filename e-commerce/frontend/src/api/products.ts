import client from './client'
import type { Product, PaginatedResponse } from '../types'

export const productsApi = {
  getAll: (params?: { query?: string; categoryId?: string; status?: string; page?: number; limit?: number }) =>
    client.get<PaginatedResponse<Product>>('/products', { params }).then(r => r.data),

  getLowStock: () =>
    client.get<Product[]>('/products/low-stock').then(r => r.data),

  getOne: (id: string) =>
    client.get<Product>(`/products/${id}`).then(r => r.data),

  create: (data: Partial<Product>) =>
    client.post<Product>('/products', data).then(r => r.data),

  update: (id: string, data: Partial<Product>) =>
    client.put<Product>(`/products/${id}`, data).then(r => r.data),

  remove: (id: string) =>
    client.delete(`/products/${id}`).then(r => r.data),
}
