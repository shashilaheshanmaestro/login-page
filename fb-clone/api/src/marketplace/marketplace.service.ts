import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { MarketplaceListing, MarketplaceListingDocument } from './marketplace.schema';

@Injectable()
export class MarketplaceService {
  constructor(
    @InjectModel(MarketplaceListing.name)
    private listingModel: Model<MarketplaceListingDocument>,
  ) {}

  async createListing(userId: string, data: any) {
    return this.listingModel.create({
      seller: new Types.ObjectId(userId),
      ...data,
    });
  }

  async getListings(query?: string, category?: string, page = 1) {
    const limit = 20;
    const filter: any = { status: 'active' };
    if (query) filter.title = { $regex: query, $options: 'i' };
    if (category) filter.category = category;

    return this.listingModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('seller', 'firstName lastName avatar');
  }

  async getListing(id: string) {
    const listing = await this.listingModel
      .findById(id)
      .populate('seller', 'firstName lastName avatar');
    if (!listing) throw new NotFoundException('Listing not found');
    return listing;
  }

  async getUserListings(userId: string) {
    return this.listingModel
      .find({ seller: new Types.ObjectId(userId) })
      .sort({ createdAt: -1 })
      .populate('seller', 'firstName lastName avatar');
  }

  async updateListing(id: string, userId: string, data: any) {
    const listing = await this.listingModel.findById(id);
    if (!listing) throw new NotFoundException('Listing not found');
    if (listing.seller.toString() !== userId) throw new ForbiddenException();
    return this.listingModel.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteListing(id: string, userId: string) {
    const listing = await this.listingModel.findById(id);
    if (!listing) throw new NotFoundException('Listing not found');
    if (listing.seller.toString() !== userId) throw new ForbiddenException();
    await listing.deleteOne();
    return { message: 'Listing deleted' };
  }
}
