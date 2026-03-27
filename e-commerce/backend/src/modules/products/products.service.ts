import { Injectable, NotFoundException } from '@nestjs/common';
import { DataStoreService } from '../../common/data-store.service';
import { CreateProductDto, UpdateProductDto } from './products.dto';
import { Product } from '../../common/interfaces';

@Injectable()
export class ProductsService {
  constructor(private dataStore: DataStoreService) {}

  private enrich(product: Product) {
    const categories = this.dataStore.getCategories();
    const suppliers = this.dataStore.getSuppliers();
    const category = categories.find(c => c.id === product.categoryId);
    const supplier = suppliers.find(s => s.id === product.supplierId);
    const status = product.quantity === 0 ? 'OUT_OF_STOCK'
      : product.quantity <= product.minStockLevel ? 'LOW_STOCK'
      : 'IN_STOCK';
    return { ...product, category: category || null, supplier: supplier || null, status };
  }

  findAll(query?: string, categoryId?: string, status?: string, page = 1, limit = 20) {
    let products = this.dataStore.getProducts().map(p => this.enrich(p));

    if (query) {
      const q = query.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category?.name.toLowerCase().includes(q)
      );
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

  findOne(id: string) {
    const product = this.dataStore.getProductById(id);
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return this.enrich(product);
  }

  create(dto: CreateProductDto) {
    const now = new Date().toISOString();
    const product: Product = {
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

  update(id: string, dto: UpdateProductDto) {
    const updated = this.dataStore.updateProduct(id, dto);
    if (!updated) throw new NotFoundException(`Product ${id} not found`);
    return this.enrich(updated);
  }

  remove(id: string) {
    const deleted = this.dataStore.deleteProduct(id);
    if (!deleted) throw new NotFoundException(`Product ${id} not found`);
    return { message: 'Product deleted' };
  }
}
