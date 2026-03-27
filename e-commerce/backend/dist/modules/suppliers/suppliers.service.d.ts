import { DataStoreService } from '../../common/data-store.service';
import { CreateSupplierDto, UpdateSupplierDto } from './suppliers.dto';
import { Supplier } from '../../common/interfaces';
export declare class SuppliersService {
    private dataStore;
    constructor(dataStore: DataStoreService);
    findAll(): {
        productCount: number;
        id: string;
        name: string;
        contactPerson: string;
        email: string;
        phone: string;
        address: string;
        createdAt: string;
        updatedAt: string;
    }[];
    findOne(id: string): Supplier;
    create(dto: CreateSupplierDto): Supplier;
    update(id: string, dto: UpdateSupplierDto): Supplier;
    remove(id: string): {
        message: string;
    };
}
