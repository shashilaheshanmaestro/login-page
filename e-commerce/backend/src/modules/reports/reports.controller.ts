import { Controller, Get, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('low-stock')
  getLowStockReport() {
    return this.reportsService.getLowStockReport();
  }

  @Get('transactions')
  getTransactionReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.reportsService.getTransactionReport(startDate, endDate);
  }

  @Get('inventory-value')
  getInventoryValueReport() {
    return this.reportsService.getInventoryValueReport();
  }
}
