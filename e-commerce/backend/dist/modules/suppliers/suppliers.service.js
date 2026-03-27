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
exports.SuppliersService = void 0;
const common_1 = require("@nestjs/common");
const data_store_service_1 = require("../../common/data-store.service");
let SuppliersService = class SuppliersService {
    constructor(dataStore) {
        this.dataStore = dataStore;
    }
    findAll() {
        const suppliers = this.dataStore.getSuppliers();
        const products = this.dataStore.getProducts();
        return suppliers.map(sup => ({
            ...sup,
            productCount: products.filter(p => p.supplierId === sup.id).length,
        }));
    }
    findOne(id) {
        const sup = this.dataStore.getSupplierById(id);
        if (!sup)
            throw new common_1.NotFoundException(`Supplier ${id} not found`);
        return sup;
    }
    create(dto) {
        const now = new Date().toISOString();
        const supplier = {
            id: this.dataStore.generateId('sup'),
            name: dto.name,
            contactPerson: dto.contactPerson || '',
            email: dto.email || '',
            phone: dto.phone || '',
            address: dto.address || '',
            createdAt: now,
            updatedAt: now,
        };
        return this.dataStore.addSupplier(supplier);
    }
    update(id, dto) {
        const updated = this.dataStore.updateSupplier(id, dto);
        if (!updated)
            throw new common_1.NotFoundException(`Supplier ${id} not found`);
        return updated;
    }
    remove(id) {
        const deleted = this.dataStore.deleteSupplier(id);
        if (!deleted)
            throw new common_1.NotFoundException(`Supplier ${id} not found`);
        return { message: 'Supplier deleted' };
    }
};
exports.SuppliersService = SuppliersService;
exports.SuppliersService = SuppliersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [data_store_service_1.DataStoreService])
], SuppliersService);
//# sourceMappingURL=suppliers.service.js.map