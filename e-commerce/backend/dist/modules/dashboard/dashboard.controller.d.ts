import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getSummary(): {
        overview: {
            totalProducts: number;
            totalCategories: number;
            totalSuppliers: number;
            totalTransactions: number;
            lowStockProducts: number;
            outOfStockProducts: number;
            totalInventoryValue: number;
            totalRetailValue: number;
        };
        recentTransactions: {
            productName: string;
            id: string;
            productId: string;
            type: import("../../common/interfaces").TransactionType;
            quantity: number;
            note: string;
            supplierId?: string;
            createdAt: string;
        }[];
        lowStockItems: {
            categoryName: string;
            status: string;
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
        }[];
        stockByCategory: {
            categoryId: string;
            categoryName: string;
            productCount: number;
            totalQuantity: number;
            totalValue: number;
        }[];
    };
}
