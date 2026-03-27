export declare class CreateProductDto {
    name: string;
    sku: string;
    categoryId: string;
    supplierId: string;
    price: number;
    costPrice: number;
    quantity: number;
    minStockLevel: number;
    description?: string;
    imageUrl?: string;
}
export declare class UpdateProductDto {
    name?: string;
    sku?: string;
    categoryId?: string;
    supplierId?: string;
    price?: number;
    costPrice?: number;
    quantity?: number;
    minStockLevel?: number;
    description?: string;
    imageUrl?: string;
}
