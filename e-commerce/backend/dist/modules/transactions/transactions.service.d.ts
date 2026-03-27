import { DataStoreService } from '../../common/data-store.service';
import { CreateTransactionDto } from './transactions.dto';
import { TransactionType } from '../../common/interfaces';
export declare class TransactionsService {
    private dataStore;
    constructor(dataStore: DataStoreService);
    private enrich;
    findAll(productId?: string, type?: string, page?: number, limit?: number): {
        data: {
            product: {
                id: string;
                name: string;
                sku: string;
            };
            supplier: {
                id: string;
                name: string;
            };
            id: string;
            productId: string;
            type: TransactionType;
            quantity: number;
            note: string;
            supplierId?: string;
            createdAt: string;
        }[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
    findOne(id: string): {
        product: {
            id: string;
            name: string;
            sku: string;
        };
        supplier: {
            id: string;
            name: string;
        };
        id: string;
        productId: string;
        type: TransactionType;
        quantity: number;
        note: string;
        supplierId?: string;
        createdAt: string;
    };
    create(dto: CreateTransactionDto): {
        product: {
            id: string;
            name: string;
            sku: string;
        };
        supplier: {
            id: string;
            name: string;
        };
        id: string;
        productId: string;
        type: TransactionType;
        quantity: number;
        note: string;
        supplierId?: string;
        createdAt: string;
    };
}
