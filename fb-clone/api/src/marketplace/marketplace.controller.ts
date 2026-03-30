import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Request, Query } from '@nestjs/common';
import { MarketplaceService } from './marketplace.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('marketplace')
@UseGuards(JwtAuthGuard)
export class MarketplaceController {
  constructor(private marketplaceService: MarketplaceService) {}

  @Get()
  getListings(
    @Query('q') query: string,
    @Query('category') category: string,
    @Query('page') page: string,
  ) {
    return this.marketplaceService.getListings(query, category, parseInt(page) || 1);
  }

  @Post()
  createListing(@Request() req: any, @Body() body: any) {
    return this.marketplaceService.createListing(req.user._id.toString(), body);
  }

  @Get('my-listings')
  getMyListings(@Request() req: any) {
    return this.marketplaceService.getUserListings(req.user._id.toString());
  }

  @Get(':id')
  getListing(@Param('id') id: string) {
    return this.marketplaceService.getListing(id);
  }

  @Put(':id')
  updateListing(@Param('id') id: string, @Request() req: any, @Body() body: any) {
    return this.marketplaceService.updateListing(id, req.user._id.toString(), body);
  }

  @Delete(':id')
  deleteListing(@Param('id') id: string, @Request() req: any) {
    return this.marketplaceService.deleteListing(id, req.user._id.toString());
  }
}
