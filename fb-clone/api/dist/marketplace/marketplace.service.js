"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarketplaceService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const marketplace_schema_1 = require("./marketplace.schema");
let MarketplaceService = class MarketplaceService {
    listingModel;
    constructor(listingModel) {
        this.listingModel = listingModel;
    }
    async createListing(userId, data) {
        return this.listingModel.create({
            seller: new mongoose_2.Types.ObjectId(userId),
            ...data,
        });
    }
    async getListings(query, category, page = 1) {
        const limit = 20;
        const filter = { status: 'active' };
        if (query)
            filter.title = { $regex: query, $options: 'i' };
        if (category)
            filter.category = category;
        return this.listingModel
            .find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('seller', 'firstName lastName avatar');
    }
    async getListing(id) {
        const listing = await this.listingModel
            .findById(id)
            .populate('seller', 'firstName lastName avatar');
        if (!listing)
            throw new common_1.NotFoundException('Listing not found');
        return listing;
    }
    async getUserListings(userId) {
        return this.listingModel
            .find({ seller: new mongoose_2.Types.ObjectId(userId) })
            .sort({ createdAt: -1 })
            .populate('seller', 'firstName lastName avatar');
    }
    async updateListing(id, userId, data) {
        const listing = await this.listingModel.findById(id);
        if (!listing)
            throw new common_1.NotFoundException('Listing not found');
        if (listing.seller.toString() !== userId)
            throw new common_1.ForbiddenException();
        return this.listingModel.findByIdAndUpdate(id, data, { new: true });
    }
    async deleteListing(id, userId) {
        const listing = await this.listingModel.findById(id);
        if (!listing)
            throw new common_1.NotFoundException('Listing not found');
        if (listing.seller.toString() !== userId)
            throw new common_1.ForbiddenException();
        await listing.deleteOne();
        return { message: 'Listing deleted' };
    }
};
exports.MarketplaceService = MarketplaceService;
exports.MarketplaceService = MarketplaceService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(marketplace_schema_1.MarketplaceListing.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], MarketplaceService);
//# sourceMappingURL=marketplace.service.js.map