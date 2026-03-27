import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './transactions.dto';
export declare class TransactionsController {
    private readonly transactionsService;
    constructor(transactionsService: TransactionsService);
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
            type: import("../../common/interfaces").TransactionType;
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
        type: import("../../common/interfaces").TransactionType;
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
        type: import("../../common/interfaces").TransactionType;
        quantity: number;
        note: string;
        supplierId?: string;
        createdAt: string;
    };
}
