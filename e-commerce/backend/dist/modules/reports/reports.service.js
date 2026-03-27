"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const data_store_service_1 = require("../../common/data-store.service");
let ReportsService = class ReportsService {
    constructor(dataStore) {
        this.dataStore = dataStore;
    }
    getLowStockReport() {
        const products = this.dataStore.getProducts();
        const lowStock = products
            .filter(p => p.quantity <= p.minStockLevel)
            .map(p => {
            const category = this.dataStore.getCategoryById(p.categoryId);
            const supplier = this.dataStore.getSupplierById(p.supplierId);
            const status = p.quantity === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK';
            const deficit = p.minStockLevel - p.quantity;
            const restockCost = Math.max(0, deficit) * p.costPrice;
            return {
                ...p,
                categoryName: category?.name || 'Unknown',
                supplierName: supplier?.name || 'Unknown',
                supplierEmail: supplier?.email || '',
                status,
                deficit: Math.max(0, deficit),
                estimatedRestockCost: Math.round(restockCost * 100) / 100,
            };
        })
            .sort((a, b) => a.quantity - b.quantity);
        return {
            totalItems: lowStock.length,
            outOfStock: lowStock.filter(p => p.status === 'OUT_OF_STOCK').length,
            lowStock: lowStock.filter(p => p.status === 'LOW_STOCK').length,
            totalEstimatedRestockCost: Math.round(lowStock.reduce((sum, p) => sum + p.estimatedRestockCost, 0) * 100) / 100,
            items: lowStock,
        };
    }
    getTransactionReport(startDate, endDate) {
        let transactions = this.dataStore.getTransactions();
        if (startDate) {
            const start = new Date(startDate).getTime();
            transactions = transactions.filter(t => new Date(t.createdAt).getTime() >= start);
        }
        if (endDate) {
            const end = new Date(endDate).getTime();
            transactions = transactions.filter(t => new Date(t.createdAt).getTime() <= end);
        }
        const byType = {
            STOCK_IN: transactions.filter(t => t.type === 'STOCK_IN').length,
            STOCK_OUT: transactions.filter(t => t.type === 'STOCK_OUT').length,
            ADJUSTMENT: transactions.filter(t => t.type === 'ADJUSTMENT').length,
            RETURN: transactions.filter(t => t.type === 'RETURN').length,
        };
        const enriched = transactions
            .map(t => {
            const product = this.dataStore.getProductById(t.productId);
            const supplier = t.supplierId
                ? this.dataStore.getSupplierById(t.supplierId)
                : null;
            const unitValue = t.type === 'STOCK_IN' || t.type === 'RETURN'
                ? product?.costPrice || 0
                : product?.price || 0;
            return {
                ...t,
                productName: product?.name || 'Unknown',
                productSku: product?.sku || '',
                supplierName: supplier?.name || null,
                totalValue: Math.round(t.quantity * unitValue * 100) / 100,
            };
        })
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        const totalStockIn = transactions
            .filter(t => t.type === 'STOCK_IN' || t.type === 'RETURN')
            .reduce((sum, t) => sum + t.quantity, 0);
        const totalStockOut = transactions
            .filter(t => t.type === 'STOCK_OUT')
            .reduce((sum, t) => sum + t.quantity, 0);
        return {
            summary: {
                totalTransactions: transactions.length,
                byType,
                totalStockIn,
                totalStockOut,
                netChange: totalStockIn - totalStockOut,
            },
            transactions: enriched,
        };
    }
    getInventoryValueReport() {
        const products = this.dataStore.getProducts();
        const categories = this.dataStore.getCategories();
        const byCategory = categories.map(cat => {
            const catProducts = products.filter(p => p.categoryId === cat.id);
            const costValue = catProducts.reduce((sum, p) => sum + p.costPrice * p.quantity, 0);
            const retailValue = catProducts.reduce((sum, p) => sum + p.price * p.quantity, 0);
            return {
                categoryId: cat.id,
                categoryName: cat.name,
                productCount: catProducts.length,
                totalQuantity: catProducts.reduce((sum, p) => sum + p.quantity, 0),
                costValue: Math.round(costValue * 100) / 100,
                retailValue: Math.round(retailValue * 100) / 100,
                potentialProfit: Math.round((retailValue - costValue) * 100) / 100,
            };
        });
        const totalCost = byCategory.reduce((sum, c) => sum + c.costValue, 0);
        const totalRetail = byCategory.reduce((sum, c) => sum + c.retailValue, 0);
        return {
            summary: {
                totalCostValue: Math.round(totalCost * 100) / 100,
                totalRetailValue: Math.round(totalRetail * 100) / 100,
                totalPotentialProfit: Math.round((totalRetail - totalCost) * 100) / 100,
                profitMargin: totalRetail > 0
                    ? Math.round(((totalRetail - totalCost) / totalRetail) * 10000) / 100
                    : 0,
            },
            byCategory,
        };
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [data_store_service_1.DataStoreService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map