import { Injectable, NotFoundException } from '@nestjs/common';
import { DataStoreService } from '../../common/data-store.service';
import { CreateSupplierDto, UpdateSupplierDto } from './suppliers.dto';
import { Supplier } from '../../common/interfaces';

@Injectable()
export class SuppliersService {
  constructor(private dataStore: DataStoreService) {}

  findAll() {
    const suppliers = this.dataStore.getSuppliers();
    const products = this.dataStore.getProducts();
    return suppliers.map(sup => ({
      ...sup,
      productCount: products.filter(p => p.supplierId === sup.id).length,
    }));
  }

  findOne(id: string) {
    const sup = this.dataStore.getSupplierById(id);
    if (!sup) throw new NotFoundException(`Supplier ${id} not found`);
    return sup;
  }

  create(dto: CreateSupplierDto) {
    const now = new Date().toISOString();
    const supplier: Supplier = {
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

  update(id: string, dto: UpdateSupplierDto) {
    const updated = this.dataStore.updateSupplier(id, dto);
    if (!updated) throw new NotFoundException(`Supplier ${id} not found`);
    return updated;
  }

  remove(id: string) {
    const deleted = this.dataStore.deleteSupplier(id);
    if (!deleted) throw new NotFoundException(`Supplier ${id} not found`);
    return { message: 'Supplier deleted' };
  }
}
