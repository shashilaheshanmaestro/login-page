import { CategoriesService } from './categories.service';
import { CreateCategoryDto, UpdateCategoryDto } from './categories.dto';
export declare class CategoriesController {
    private categoriesService;
    constructor(categoriesService: CategoriesService);
    findAll(): {
        productCount: number;
        id: string;
        name: string;
        description: string;
        createdAt: string;
        updatedAt: string;
    }[];
    findOne(id: string): import("../../common/interfaces").Category;
    create(dto: CreateCategoryDto): import("../../common/interfaces").Category;
    update(id: string, dto: UpdateCategoryDto): import("../../common/interfaces").Category;
    remove(id: string): {
        message: string;
    };
}
