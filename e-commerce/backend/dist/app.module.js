"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const data_store_service_1 = require("./common/data-store.service");
const categories_module_1 = require("./modules/categories/categories.module");
const products_module_1 = require("./modules/products/products.module");
const suppliers_module_1 = require("./modules/suppliers/suppliers.module");
const transactions_module_1 = require("./modules/transactions/transactions.module");
const dashboard_module_1 = require("./modules/dashboard/dashboard.module");
const reports_module_1 = require("./modules/reports/reports.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [
            categories_module_1.CategoriesModule,
            products_module_1.ProductsModule,
            suppliers_module_1.SuppliersModule,
            transactions_module_1.TransactionsModule,
            dashboard_module_1.DashboardModule,
            reports_module_1.ReportsModule,
        ],
        providers: [data_store_service_1.DataStoreService],
        exports: [data_store_service_1.DataStoreService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map