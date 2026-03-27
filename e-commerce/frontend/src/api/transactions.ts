import client from './client'
import type { Transaction, PaginatedResponse } from '../types'

export const transactionsApi = {
  getAll: (params?: { productId?: string; type?: string; page?: number; limit?: number }) =>
    client.get<PaginatedResponse<Transaction>>('/transactions', { params }).then(r => r.data),

  getOne: (id: string) =>
    client.get<Transaction>(`/transactions/${id}`).then(r => r.data),

  create: (data: { productId: string; type: string; quantity: number; note?: string; supplierId?: string }) =>
    client.post<Transaction>('/transactions', data).then(r => r.data),
}
