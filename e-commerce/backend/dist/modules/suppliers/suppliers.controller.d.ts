import { SuppliersService } from './suppliers.service';
import { CreateSupplierDto, UpdateSupplierDto } from './suppliers.dto';
export declare class SuppliersController {
    private suppliersService;
    constructor(suppliersService: SuppliersService);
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
    findOne(id: string): import("../../common/interfaces").Supplier;
    create(dto: CreateSupplierDto): import("../../common/interfaces").Supplier;
    update(id: string, dto: UpdateSupplierDto): import("../../common/interfaces").Supplier;
    remove(id: string): {
        message: string;
    };
}
