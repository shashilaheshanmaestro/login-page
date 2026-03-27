export interface Category {
    id: string;
    name: string;
    description: string;
    createdAt: string;
    updatedAt: string;
}
export interface Supplier {
    id: string;
    name: string;
    contactPerson: string;
    email: string;
    phone: string;
    address: string;
    createdAt: string;
    updatedAt: string;
}
export interface Product {
    id: string;
    name: string;
    sku: string;
    categoryId: string;
    supplierId: string;
    price: number;
    costPrice: number;
    quantity: number;
    minStockLevel: number;
    description: string;
    imageUrl: string;
    createdAt: string;
    updatedAt: string;
}
export type TransactionType = 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT' | 'RETURN';
export interface Transaction {
    id: string;
    productId: string;
    type: TransactionType;
    quantity: number;
    note: string;
    supplierId?: string;
    createdAt: string;
}
