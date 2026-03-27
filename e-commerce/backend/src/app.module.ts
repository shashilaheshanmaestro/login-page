import { Global, Module } from '@nestjs/common';
import { DataStoreService } from './common/data-store.service';
import { CategoriesModule } from './modules/categories/categories.module';
import { ProductsModule } from './modules/products/products.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { ReportsModule } from './modules/reports/reports.module';

@Global()
@Module({
  imports: [
    CategoriesModule,
    ProductsModule,
    SuppliersModule,
    TransactionsModule,
    DashboardModule,
    ReportsModule,
  ],
  providers: [DataStoreService],
  exports: [DataStoreService],
})
export class AppModule {}
