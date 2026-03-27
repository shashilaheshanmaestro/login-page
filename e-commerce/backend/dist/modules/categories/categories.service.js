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
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const data_store_service_1 = require("../../common/data-store.service");
let CategoriesService = class CategoriesService {
    constructor(dataStore) {
        this.dataStore = dataStore;
    }
    findAll() {
        const categories = this.dataStore.getCategories();
        const products = this.dataStore.getProducts();
        return categories.map(cat => ({
            ...cat,
            productCount: products.filter(p => p.categoryId === cat.id).length,
        }));
    }
    findOne(id) {
        const cat = this.dataStore.getCategoryById(id);
        if (!cat)
            throw new common_1.NotFoundException(`Category ${id} not found`);
        return cat;
    }
    create(dto) {
        const now = new Date().toISOString();
        const category = {
            id: this.dataStore.generateId('cat'),
            name: dto.name,
            description: dto.description || '',
            createdAt: now,
            updatedAt: now,
        };
        return this.dataStore.addCategory(category);
    }
    update(id, dto) {
        const updated = this.dataStore.updateCategory(id, dto);
        if (!updated)
            throw new common_1.NotFoundException(`Category ${id} not found`);
        return updated;
    }
    remove(id) {
        const deleted = this.dataStore.deleteCategory(id);
        if (!deleted)
            throw new common_1.NotFoundException(`Category ${id} not found`);
        return { message: 'Category deleted' };
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [data_store_service_1.DataStoreService])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map