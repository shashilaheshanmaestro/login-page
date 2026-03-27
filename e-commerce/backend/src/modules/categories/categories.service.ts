import { Injectable, NotFoundException } from '@nestjs/common';
import { DataStoreService } from '../../common/data-store.service';
import { CreateCategoryDto, UpdateCategoryDto } from './categories.dto';
import { Category } from '../../common/interfaces';

@Injectable()
export class CategoriesService {
  constructor(private dataStore: DataStoreService) {}

  findAll() {
    const categories = this.dataStore.getCategories();
    const products = this.dataStore.getProducts();
    return categories.map(cat => ({
      ...cat,
      productCount: products.filter(p => p.categoryId === cat.id).length,
    }));
  }

  findOne(id: string) {
    const cat = this.dataStore.getCategoryById(id);
    if (!cat) throw new NotFoundException(`Category ${id} not found`);
    return cat;
  }

  create(dto: CreateCategoryDto) {
    const now = new Date().toISOString();
    const category: Category = {
      id: this.dataStore.generateId('cat'),
      name: dto.name,
      description: dto.description || '',
      createdAt: now,
      updatedAt: now,
    };
    return this.dataStore.addCategory(category);
  }

  update(id: string, dto: UpdateCategoryDto) {
    const updated = this.dataStore.updateCategory(id, dto);
    if (!updated) throw new NotFoundException(`Category ${id} not found`);
    return updated;
  }

  remove(id: string) {
    const deleted = this.dataStore.deleteCategory(id);
    if (!deleted) throw new NotFoundException(`Category ${id} not found`);
    return { message: 'Category deleted' };
  }
}
