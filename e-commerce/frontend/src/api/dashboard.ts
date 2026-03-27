import client from './client'
import type { DashboardSummary } from '../types'

export const dashboardApi = {
  getSummary: () =>
    client.get<DashboardSummary>('/dashboard').then(r => r.data),
}

export const reportsApi = {
  getLowStock: () =>
    client.get('/reports/low-stock').then(r => r.data),

  getTransactions: (params?: { startDate?: string; endDate?: string }) =>
    client.get('/reports/transactions', { params }).then(r => r.data),

  getInventoryValue: () =>
    client.get('/reports/inventory-value').then(r => r.data),
}
