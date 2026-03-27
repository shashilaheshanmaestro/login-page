import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { DataStoreService } from '../../common/data-store.service';
import { CreateTransactionDto } from './transactions.dto';
import { Transaction, TransactionType } from '../../common/interfaces';

@Injectable()
export class TransactionsService {
  constructor(private dataStore: DataStoreService) {}

  private enrich(txn: Transaction) {
    const product = this.dataStore.getProductById(txn.productId);
    const supplier = txn.supplierId ? this.dataStore.getSupplierById(txn.supplierId) : null;
    return {
      ...txn,
      product: product ? { id: product.id, name: product.name, sku: product.sku } : null,
      supplier: supplier ? { id: supplier.id, name: supplier.name } : null,
    };
  }

  findAll(productId?: string, type?: string, page = 1, limit = 20) {
    let txns = this.dataStore.getTransactions();

    if (productId) {
      txns = txns.filter(t => t.productId === productId);
    }
    if (type) {
      txns = txns.filter(t => t.type === type);
    }

    // Sort newest first
    txns = [...txns].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const total = txns.length;
    const start = (page - 1) * limit;
    const data = txns.slice(start, start + limit).map(t => this.enrich(t));

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  findOne(id: string) {
    const txn = this.dataStore.getTransactionById(id);
    if (!txn) throw new NotFoundException(`Transaction ${id} not found`);
    return this.enrich(txn);
  }

  create(dto: CreateTransactionDto) {
    const product = this.dataStore.getProductById(dto.productId);
    if (!product) throw new NotFoundException(`Product ${dto.productId} not found`);

    if (dto.type === 'STOCK_OUT' && product.quantity < dto.quantity) {
      throw new BadRequestException(
        `Insufficient stock. Available: ${product.quantity}, requested: ${dto.quantity}`,
      );
    }

    const txn: Transaction = {
      id: this.dataStore.generateId('txn'),
      productId: dto.productId,
      type: dto.type as TransactionType,
      quantity: dto.quantity,
      note: dto.note || '',
      supplierId: dto.supplierId,
      createdAt: new Date().toISOString(),
    };

    return this.enrich(this.dataStore.addTransaction(txn));
  }
}
