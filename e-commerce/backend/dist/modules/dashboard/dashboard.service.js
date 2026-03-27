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
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const data_store_service_1 = require("../../common/data-store.service");
let DashboardService = class DashboardService {
    constructor(dataStore) {
        this.dataStore = dataStore;
    }
    getSummary() {
        const products = this.dataStore.getProducts();
        const categories = this.dataStore.getCategories();
        const suppliers = this.dataStore.getSuppliers();
        const transactions = this.dataStore.getTransactions();
        const totalProducts = products.length;
        const totalCategories = categories.length;
        const totalSuppliers = suppliers.length;
        const totalTransactions = transactions.length;
        const lowStockProducts = products.filter(p => p.quantity > 0 && p.quantity <= p.minStockLevel).length;
        const outOfStockProducts = products.filter(p => p.quantity === 0).length;
        const totalInventoryValue = products.reduce((sum, p) => sum + p.costPrice * p.quantity, 0);
        const totalRetailValue = products.reduce((sum, p) => sum + p.price * p.quantity, 0);
        const recentTransactions = [...transactions]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5)
            .map(t => {
            const product = this.dataStore.getProductById(t.productId);
            return {
                ...t,
                productName: product?.name || 'Unknown',
            };
        });
        const lowStockItems = products
            .filter(p => p.quantity <= p.minStockLevel)
            .sort((a, b) => a.quantity - b.quantity)
            .slice(0, 5)
            .map(p => {
            const category = this.dataStore.getCategoryById(p.categoryId);
            const status = p.quantity === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK';
            return { ...p, categoryName: category?.name || 'Unknown', status };
        });
        const stockByCategory = categories.map(cat => {
            const catProducts = products.filter(p => p.categoryId === cat.id);
            const value = catProducts.reduce((sum, p) => sum + p.costPrice * p.quantity, 0);
            const totalQty = catProducts.reduce((sum, p) => sum + p.quantity, 0);
            return {
                categoryId: cat.id,
                categoryName: cat.name,
                productCount: catProducts.length,
                totalQuantity: totalQty,
                totalValue: Math.round(value * 100) / 100,
            };
        });
        return {
            overview: {
                totalProducts,
                totalCategories,
                totalSuppliers,
                totalTransactions,
                lowStockProducts,
                outOfStockProducts,
                totalInventoryValue: Math.round(totalInventoryValue * 100) / 100,
                totalRetailValue: Math.round(totalRetailValue * 100) / 100,
            },
            recentTransactions,
            lowStockItems,
            stockByCategory,
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [data_store_service_1.DataStoreService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map