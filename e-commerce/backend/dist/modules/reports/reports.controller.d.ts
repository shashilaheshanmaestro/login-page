import { ReportsService } from './reports.service';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    getLowStockReport(): {
        totalItems: number;
        outOfStock: number;
        lowStock: number;
        totalEstimatedRestockCost: number;
        items: {
            categoryName: string;
            supplierName: string;
            supplierEmail: string;
            status: string;
            deficit: number;
            estimatedRestockCost: number;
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
    };
    getTransactionReport(startDate?: string, endDate?: string): {
        summary: {
            totalTransactions: number;
            byType: {
                STOCK_IN: number;
                STOCK_OUT: number;
                ADJUSTMENT: number;
                RETURN: number;
            };
            totalStockIn: number;
            totalStockOut: number;
            netChange: number;
        };
        transactions: {
            productName: string;
            productSku: string;
            supplierName: string;
            totalValue: number;
            id: string;
            productId: string;
            type: import("../../common/interfaces").TransactionType;
            quantity: number;
            note: string;
            supplierId?: string;
            createdAt: string;
        }[];
    };
    getInventoryValueReport(): {
        summary: {
            totalCostValue: number;
            totalRetailValue: number;
            totalPotentialProfit: number;
            profitMargin: number;
        };
        byCategory: {
            categoryId: string;
            categoryName: string;
            productCount: number;
            totalQuantity: number;
            costValue: number;
            retailValue: number;
            potentialProfit: number;
        }[];
    };
}
