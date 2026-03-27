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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const data_store_service_1 = require("../../common/data-store.service");
let ProductsService = class ProductsService {
    constructor(dataStore) {
        this.dataStore = dataStore;
    }
    enrich(product) {
        const categories = this.dataStore.getCategories();
        const suppliers = this.dataStore.getSuppliers();
        const category = categories.find(c => c.id === product.categoryId);
        const supplier = suppliers.find(s => s.id === product.supplierId);
        const status = product.quantity === 0 ? 'OUT_OF_STOCK'
            : product.quantity <= product.minStockLevel ? 'LOW_STOCK'
                : 'IN_STOCK';
        return { ...product, category: category || null, supplier: supplier || null, status };
    }
    findAll(query, categoryId, status, page = 1, limit = 20) {
        let products = this.dataStore.getProducts().map(p => this.enrich(p));
        if (query) {
            const q = query.toLowerCase();
            products = products.filter(p => p.name.toLowerCase().includes(q) ||
                p.sku.toLowerCase().includes(q) ||
                p.category?.name.toLowerCase().includes(q));
        }
        if (categoryId) {
            products = products.filter(p => p.categoryId === categoryId);
        }
        if (status) {
            products = products.filter(p => p.status === status);
        }
        const total = products.length;
        const start = (page - 1) * limit;
        const data = products.slice(start, start + limit);
        return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    findLowStock() {
        return this.dataStore.getProducts()
            .filter(p => p.quantity <= p.minStockLevel)
            .map(p => this.enrich(p));
    }
    findOne(id) {
        const product = this.dataStore.getProductById(id);
        if (!product)
            throw new common_1.NotFoundException(`Product ${id} not found`);
        return this.enrich(product);
    }
    create(dto) {
        const now = new Date().toISOString();
        const product = {
            id: this.dataStore.generateId('prod'),
            name: dto.name,
            sku: dto.sku,
            categoryId: dto.categoryId,
            supplierId: dto.supplierId,
            price: dto.price,
            costPrice: dto.costPrice,
            quantity: dto.quantity,
            minStockLevel: dto.minStockLevel,
            description: dto.description || '',
            imageUrl: dto.imageUrl || '',
            createdAt: now,
            updatedAt: now,
        };
        return this.enrich(this.dataStore.addProduct(product));
    }
    update(id, dto) {
        const updated = this.dataStore.updateProduct(id, dto);
        if (!updated)
            throw new common_1.NotFoundException(`Product ${id} not found`);
        return this.enrich(updated);
    }
    remove(id) {
        const deleted = this.dataStore.deleteProduct(id);
        if (!deleted)
            throw new common_1.NotFoundException(`Product ${id} not found`);
        return { message: 'Product deleted' };
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [data_store_service_1.DataStoreService])
], ProductsService);
//# sourceMappingURL=products.service.js.map