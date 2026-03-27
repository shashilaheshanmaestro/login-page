import { Category, Supplier, Product, Transaction } from './interfaces';
export declare class DataStoreService {
    private categories;
    private suppliers;
    private products;
    private transactions;
    private idCounter;
    generateId(prefix: string): string;
    getCategories(): Category[];
    getCategoryById(id: string): Category | undefined;
    addCategory(cat: Category): Category;
    updateCategory(id: string, data: Partial<Category>): Category | undefined;
    deleteCategory(id: string): boolean;
    getSuppliers(): Supplier[];
    getSupplierById(id: string): Supplier | undefined;
    addSupplier(sup: Supplier): Supplier;
    updateSupplier(id: string, data: Partial<Supplier>): Supplier | undefined;
    deleteSupplier(id: string): boolean;
    getProducts(): Product[];
    getProductById(id: string): Product | undefined;
    addProduct(product: Product): Product;
    updateProduct(id: string, data: Partial<Product>): Product | undefined;
    deleteProduct(id: string): boolean;
    getTransactions(): Transaction[];
    getTransactionById(id: string): Transaction | undefined;
    addTransaction(txn: Transaction): Transaction;
}
