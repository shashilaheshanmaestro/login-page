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
exports.TransactionsService = void 0;
const common_1 = require("@nestjs/common");
const data_store_service_1 = require("../../common/data-store.service");
let TransactionsService = class TransactionsService {
    constructor(dataStore) {
        this.dataStore = dataStore;
    }
    enrich(txn) {
        const product = this.dataStore.getProductById(txn.productId);
        const supplier = txn.supplierId ? this.dataStore.getSupplierById(txn.supplierId) : null;
        return {
            ...txn,
            product: product ? { id: product.id, name: product.name, sku: product.sku } : null,
            supplier: supplier ? { id: supplier.id, name: supplier.name } : null,
        };
    }
    findAll(productId, type, page = 1, limit = 20) {
        let txns = this.dataStore.getTransactions();
        if (productId) {
            txns = txns.filter(t => t.productId === productId);
        }
        if (type) {
            txns = txns.filter(t => t.type === type);
        }
        txns = [...txns].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        const total = txns.length;
        const start = (page - 1) * limit;
        const data = txns.slice(start, start + limit).map(t => this.enrich(t));
        return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    }
    findOne(id) {
        const txn = this.dataStore.getTransactionById(id);
        if (!txn)
            throw new common_1.NotFoundException(`Transaction ${id} not found`);
        return this.enrich(txn);
    }
    create(dto) {
        const product = this.dataStore.getProductById(dto.productId);
        if (!product)
            throw new common_1.NotFoundException(`Product ${dto.productId} not found`);
        if (dto.type === 'STOCK_OUT' && product.quantity < dto.quantity) {
            throw new common_1.BadRequestException(`Insufficient stock. Available: ${product.quantity}, requested: ${dto.quantity}`);
        }
        const txn = {
            id: this.dataStore.generateId('txn'),
            productId: dto.productId,
            type: dto.type,
            quantity: dto.quantity,
            note: dto.note || '',
            supplierId: dto.supplierId,
            createdAt: new Date().toISOString(),
        };
        return this.enrich(this.dataStore.addTransaction(txn));
    }
};
exports.TransactionsService = TransactionsService;
exports.TransactionsService = TransactionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [data_store_service_1.DataStoreService])
], TransactionsService);
//# sourceMappingURL=transactions.service.js.map