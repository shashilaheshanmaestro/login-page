import { DataStoreService } from '../../common/data-store.service';
import { CreateCategoryDto, UpdateCategoryDto } from './categories.dto';
import { Category } from '../../common/interfaces';
export declare class CategoriesService {
    private dataStore;
    constructor(dataStore: DataStoreService);
    findAll(): {
        productCount: number;
        id: string;
        name: string;
        description: string;
        createdAt: string;
        updatedAt: string;
    }[];
    findOne(id: string): Category;
    create(dto: CreateCategoryDto): Category;
    update(id: string, dto: UpdateCategoryDto): Category;
    remove(id: string): {
        message: string;
    };
}
