export interface Category {
  id: string
  name: string
  description: string
  productCount?: number
  createdAt: string
  updatedAt: string
}

export interface Supplier {
  id: string
  name: string
  contactPerson: string
  email: string
  phone: string
  address: string
  productCount?: number
  createdAt: string
  updatedAt: string
}

export interface Product {
  id: string
  name: string
  sku: string
  categoryId: string
  supplierId: string
  category?: Category | null
  supplier?: Supplier | null
  price: number
  costPrice: number
  quantity: number
  minStockLevel: number
  description: string
  imageUrl: string
  status?: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'
  createdAt: string
  updatedAt: string
}

export type TransactionType = 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT' | 'RETURN'

export interface Transaction {
  id: string
  productId: string
  product?: { id: string; name: string; sku: string } | null
  type: TransactionType
  quantity: number
  note: string
  supplierId?: string
  supplier?: { id: string; name: string } | null
  createdAt: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface DashboardSummary {
  overview: {
    totalProducts: number
    totalCategories: number
    totalSuppliers: number
    totalTransactions: number
    lowStockProducts: number
    outOfStockProducts: number
    totalInventoryValue: number
    totalRetailValue: number
  }
  recentTransactions: (Transaction & { productName: string })[]
  lowStockItems: (Product & { categoryName: string; status: string })[]
  stockByCategory: {
    categoryId: string
    categoryName: string
    productCount: number
    totalQuantity: number
    totalValue: number
  }[]
}
