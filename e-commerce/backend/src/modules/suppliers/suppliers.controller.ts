import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import { CreateSupplierDto, UpdateSupplierDto } from './suppliers.dto';

@Controller('suppliers')
export class SuppliersController {
  constructor(private suppliersService: SuppliersService) {}

  @Get()
  findAll() { return this.suppliersService.findAll(); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.suppliersService.findOne(id); }

  @Post()
  create(@Body() dto: CreateSupplierDto) { return this.suppliersService.create(dto); }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateSupplierDto) { return this.suppliersService.update(id, dto); }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.suppliersService.remove(id); }
}
