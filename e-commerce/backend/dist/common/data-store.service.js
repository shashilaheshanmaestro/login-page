"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DataStoreService = void 0;
const common_1 = require("@nestjs/common");
let DataStoreService = class DataStoreService {
    constructor() {
        this.categories = [
            { id: 'cat-1', name: 'Smartphones', description: 'Mobile phones and accessories', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
            { id: 'cat-2', name: 'Laptops', description: 'Laptops and notebooks', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
            { id: 'cat-3', name: 'Tablets', description: 'Tablet computers', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
            { id: 'cat-4', name: 'Audio', description: 'Headphones, speakers, and audio equipment', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
            { id: 'cat-5', name: 'Cameras', description: 'Digital cameras and accessories', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
            { id: 'cat-6', name: 'Gaming', description: 'Gaming consoles and accessories', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
            { id: 'cat-7', name: 'Wearables', description: 'Smartwatches and fitness trackers', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
        ];
        this.suppliers = [
            { id: 'sup-1', name: 'TechDistrib Inc.', contactPerson: 'John Smith', email: 'john@techdistrib.com', phone: '+1-555-0101', address: '123 Tech Street, San Jose, CA', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
            { id: 'sup-2', name: 'ElectroParts Ltd.', contactPerson: 'Jane Doe', email: 'jane@electroparts.com', phone: '+1-555-0102', address: '456 Circuit Ave, Austin, TX', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
            { id: 'sup-3', name: 'GlobalGadgets Co.', contactPerson: 'Mike Chen', email: 'mike@globalgadgets.com', phone: '+1-555-0103', address: '789 Digital Blvd, Seattle, WA', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
            { id: 'sup-4', name: 'ProSource Electronics', contactPerson: 'Sarah Lee', email: 'sarah@prosource.com', phone: '+1-555-0104', address: '321 Silicon Way, Mountain View, CA', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
        ];
        this.products = [
            { id: 'prod-1', name: 'iPhone 15 Pro', sku: 'APL-IP15P-256', categoryId: 'cat-1', supplierId: 'sup-1', price: 1199.99, costPrice: 950.00, quantity: 45, minStockLevel: 10, description: 'Latest Apple iPhone 15 Pro with titanium design', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-2', name: 'Samsung Galaxy S24', sku: 'SAM-GS24-128', categoryId: 'cat-1', supplierId: 'sup-1', price: 899.99, costPrice: 700.00, quantity: 32, minStockLevel: 10, description: 'Samsung flagship with AI features', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-3', name: 'Google Pixel 8', sku: 'GOG-PX8-128', categoryId: 'cat-1', supplierId: 'sup-2', price: 699.99, costPrice: 520.00, quantity: 8, minStockLevel: 10, description: 'Google Pixel with advanced AI camera', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-4', name: 'MacBook Pro 14"', sku: 'APL-MBP14-512', categoryId: 'cat-2', supplierId: 'sup-1', price: 1999.99, costPrice: 1600.00, quantity: 20, minStockLevel: 5, description: 'Apple MacBook Pro with M3 chip', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-5', name: 'Dell XPS 15', sku: 'DEL-XPS15-1TB', categoryId: 'cat-2', supplierId: 'sup-2', price: 1799.99, costPrice: 1400.00, quantity: 15, minStockLevel: 5, description: 'Dell premium laptop with OLED display', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-6', name: 'Lenovo ThinkPad X1', sku: 'LEN-TPX1-512', categoryId: 'cat-2', supplierId: 'sup-3', price: 1499.99, costPrice: 1150.00, quantity: 3, minStockLevel: 5, description: 'Business laptop with exceptional keyboard', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-7', name: 'iPad Pro 12.9"', sku: 'APL-IPP12-256', categoryId: 'cat-3', supplierId: 'sup-1', price: 1099.99, costPrice: 850.00, quantity: 25, minStockLevel: 8, description: 'iPad Pro with M2 chip and Liquid Retina XDR', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-8', name: 'Samsung Galaxy Tab S9', sku: 'SAM-GTS9-256', categoryId: 'cat-3', supplierId: 'sup-2', price: 799.99, costPrice: 620.00, quantity: 18, minStockLevel: 8, description: 'Premium Android tablet', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-9', name: 'Sony WH-1000XM5', sku: 'SNY-WH1K-BLK', categoryId: 'cat-4', supplierId: 'sup-3', price: 349.99, costPrice: 250.00, quantity: 40, minStockLevel: 15, description: 'Industry-leading noise canceling headphones', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-10', name: 'Bose QuietComfort 45', sku: 'BOS-QC45-WHT', categoryId: 'cat-4', supplierId: 'sup-4', price: 279.99, costPrice: 200.00, quantity: 28, minStockLevel: 15, description: 'Premium noise canceling headphones', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-11', name: 'Apple AirPods Pro 2', sku: 'APL-APP2-WHT', categoryId: 'cat-4', supplierId: 'sup-1', price: 249.99, costPrice: 180.00, quantity: 60, minStockLevel: 20, description: 'Active noise canceling earbuds with H2 chip', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-12', name: 'Sony A7 IV', sku: 'SNY-A7IV-BDY', categoryId: 'cat-5', supplierId: 'sup-3', price: 2499.99, costPrice: 2000.00, quantity: 7, minStockLevel: 5, description: 'Full-frame mirrorless camera', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-13', name: 'Canon EOS R6 Mark II', sku: 'CAN-R6M2-BDY', categoryId: 'cat-5', supplierId: 'sup-4', price: 2499.99, costPrice: 1950.00, quantity: 5, minStockLevel: 5, description: 'Professional mirrorless camera', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-14', name: 'PlayStation 5', sku: 'SNY-PS5-STD', categoryId: 'cat-6', supplierId: 'sup-3', price: 499.99, costPrice: 380.00, quantity: 12, minStockLevel: 8, description: 'Sony PlayStation 5 gaming console', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-15', name: 'Xbox Series X', sku: 'MSF-XSX-STD', categoryId: 'cat-6', supplierId: 'sup-2', price: 499.99, costPrice: 375.00, quantity: 10, minStockLevel: 8, description: 'Microsoft Xbox Series X gaming console', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-16', name: 'Nintendo Switch OLED', sku: 'NTD-SWOL-WHT', categoryId: 'cat-6', supplierId: 'sup-4', price: 349.99, costPrice: 260.00, quantity: 0, minStockLevel: 8, description: 'Nintendo Switch with OLED screen', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-17', name: 'Apple Watch Series 9', sku: 'APL-AWS9-45', categoryId: 'cat-7', supplierId: 'sup-1', price: 429.99, costPrice: 320.00, quantity: 35, minStockLevel: 12, description: 'Apple Watch with Double Tap gesture', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-18', name: 'Samsung Galaxy Watch 6', sku: 'SAM-GW6-44', categoryId: 'cat-7', supplierId: 'sup-2', price: 299.99, costPrice: 220.00, quantity: 22, minStockLevel: 12, description: 'Samsung smartwatch with health monitoring', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-19', name: 'Garmin Fenix 7', sku: 'GAR-FX7-PRO', categoryId: 'cat-7', supplierId: 'sup-4', price: 799.99, costPrice: 600.00, quantity: 4, minStockLevel: 5, description: 'Premium multisport GPS smartwatch', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-20', name: 'Fitbit Charge 6', sku: 'FIT-CH6-BLK', categoryId: 'cat-7', supplierId: 'sup-3', price: 159.99, costPrice: 110.00, quantity: 55, minStockLevel: 20, description: 'Fitness tracker with Google apps', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-21', name: 'DJI Mini 4 Pro', sku: 'DJI-M4P-FLY', categoryId: 'cat-5', supplierId: 'sup-3', price: 759.99, costPrice: 580.00, quantity: 6, minStockLevel: 5, description: 'Compact drone with 4K camera', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
            { id: 'prod-22', name: 'JBL Charge 5', sku: 'JBL-CH5-BLU', categoryId: 'cat-4', supplierId: 'sup-4', price: 179.99, costPrice: 125.00, quantity: 2, minStockLevel: 15, description: 'Portable waterproof Bluetooth speaker', imageUrl: '', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-01-15T00:00:00Z' },
        ];
        this.transactions = [
            { id: 'txn-1', productId: 'prod-1', type: 'STOCK_IN', quantity: 50, note: 'Initial stock', supplierId: 'sup-1', createdAt: '2024-01-15T08:00:00Z' },
            { id: 'txn-2', productId: 'prod-2', type: 'STOCK_IN', quantity: 40, note: 'Initial stock', supplierId: 'sup-1', createdAt: '2024-01-15T08:30:00Z' },
            { id: 'txn-3', productId: 'prod-1', type: 'STOCK_OUT', quantity: 5, note: 'Customer sales', createdAt: '2024-02-01T10:00:00Z' },
            { id: 'txn-4', productId: 'prod-9', type: 'STOCK_IN', quantity: 40, note: 'Restock order', supplierId: 'sup-3', createdAt: '2024-02-10T09:00:00Z' },
            { id: 'txn-5', productId: 'prod-16', type: 'STOCK_OUT', quantity: 8, note: 'Online orders fulfilled', createdAt: '2024-02-15T14:00:00Z' },
            { id: 'txn-6', productId: 'prod-6', type: 'STOCK_OUT', quantity: 2, note: 'Store pickup', createdAt: '2024-03-01T11:00:00Z' },
            { id: 'txn-7', productId: 'prod-22', type: 'STOCK_OUT', quantity: 13, note: 'Bulk sale', createdAt: '2024-03-05T15:00:00Z' },
            { id: 'txn-8', productId: 'prod-3', type: 'STOCK_IN', quantity: 15, note: 'New stock arrival', supplierId: 'sup-2', createdAt: '2024-03-10T10:00:00Z' },
            { id: 'txn-9', productId: 'prod-3', type: 'STOCK_OUT', quantity: 7, note: 'Sales', createdAt: '2024-03-12T12:00:00Z' },
            { id: 'txn-10', productId: 'prod-19', type: 'STOCK_OUT', quantity: 1, note: 'Customer order', createdAt: '2024-03-20T16:00:00Z' },
        ];
        this.idCounter = 1000;
    }
    generateId(prefix) {
        return `${prefix}-${++this.idCounter}`;
    }
    getCategories() { return this.categories; }
    getCategoryById(id) { return this.categories.find(c => c.id === id); }
    addCategory(cat) { this.categories.push(cat); return cat; }
    updateCategory(id, data) {
        const idx = this.categories.findIndex(c => c.id === id);
        if (idx === -1)
            return undefined;
        this.categories[idx] = { ...this.categories[idx], ...data, updatedAt: new Date().toISOString() };
        return this.categories[idx];
    }
    deleteCategory(id) {
        const idx = this.categories.findIndex(c => c.id === id);
        if (idx === -1)
            return false;
        this.categories.splice(idx, 1);
        return true;
    }
    getSuppliers() { return this.suppliers; }
    getSupplierById(id) { return this.suppliers.find(s => s.id === id); }
    addSupplier(sup) { this.suppliers.push(sup); return sup; }
    updateSupplier(id, data) {
        const idx = this.suppliers.findIndex(s => s.id === id);
        if (idx === -1)
            return undefined;
        this.suppliers[idx] = { ...this.suppliers[idx], ...data, updatedAt: new Date().toISOString() };
        return this.suppliers[idx];
    }
    deleteSupplier(id) {
        const idx = this.suppliers.findIndex(s => s.id === id);
        if (idx === -1)
            return false;
        this.suppliers.splice(idx, 1);
        return true;
    }
    getProducts() { return this.products; }
    getProductById(id) { return this.products.find(p => p.id === id); }
    addProduct(product) { this.products.push(product); return product; }
    updateProduct(id, data) {
        const idx = this.products.findIndex(p => p.id === id);
        if (idx === -1)
            return undefined;
        this.products[idx] = { ...this.products[idx], ...data, updatedAt: new Date().toISOString() };
        return this.products[idx];
    }
    deleteProduct(id) {
        const idx = this.products.findIndex(p => p.id === id);
        if (idx === -1)
            return false;
        this.products.splice(idx, 1);
        return true;
    }
    getTransactions() { return this.transactions; }
    getTransactionById(id) { return this.transactions.find(t => t.id === id); }
    addTransaction(txn) {
        this.transactions.push(txn);
        const product = this.getProductById(txn.productId);
        if (product) {
            let newQty = product.quantity;
            if (txn.type === 'STOCK_IN' || txn.type === 'RETURN') {
                newQty += txn.quantity;
            }
            else if (txn.type === 'STOCK_OUT') {
                newQty -= txn.quantity;
            }
            else if (txn.type === 'ADJUSTMENT') {
                newQty = txn.quantity;
            }
            this.updateProduct(txn.productId, { quantity: Math.max(0, newQty) });
        }
        return txn;
    }
};
exports.DataStoreService = DataStoreService;
exports.DataStoreService = DataStoreService = __decorate([
    (0, common_1.Injectable)()
], DataStoreService);
//# sourceMappingURL=data-store.service.js.map