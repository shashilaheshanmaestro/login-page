import { Injectable } from '@nestjs/common';
import { DataStoreService } from '../../common/data-store.service';

@Injectable()
export class DashboardService {
  constructor(private dataStore: DataStoreService) {}

  getSummary() {
    const products = this.dataStore.getProducts();
    const categories = this.dataStore.getCategories();
    const suppliers = this.dataStore.getSuppliers();
    const transactions = this.dataStore.getTransactions();

    const totalProducts = products.length;
    const totalCategories = categories.length;
    const totalSuppliers = suppliers.length;
    const totalTransactions = transactions.length;

    const lowStockProducts = products.filter(
      p => p.quantity > 0 && p.quantity <= p.minStockLevel,
    ).length;

    const outOfStockProducts = products.filter(p => p.quantity === 0).length;

    const totalInventoryValue = products.reduce(
      (sum, p) => sum + p.costPrice * p.quantity,
      0,
    );

    const totalRetailValue = products.reduce(
      (sum, p) => sum + p.price * p.quantity,
      0,
    );

    // Recent transactions (last 5)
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

    // Top low-stock items
    const lowStockItems = products
      .filter(p => p.quantity <= p.minStockLevel)
      .sort((a, b) => a.quantity - b.quantity)
      .slice(0, 5)
      .map(p => {
        const category = this.dataStore.getCategoryById(p.categoryId);
        const status = p.quantity === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK';
        return { ...p, categoryName: category?.name || 'Unknown', status };
      });

    // Stock value by category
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
}
