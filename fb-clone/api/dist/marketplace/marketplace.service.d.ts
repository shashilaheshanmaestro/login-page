import { Model, Types } from 'mongoose';
import { MarketplaceListing, MarketplaceListingDocument } from './marketplace.schema';
export declare class MarketplaceService {
    private listingModel;
    constructor(listingModel: Model<MarketplaceListingDocument>);
    createListing(userId: string, data: any): Promise<import("mongoose").Document<unknown, {}, MarketplaceListingDocument, {}, import("mongoose").DefaultSchemaOptions> & MarketplaceListing & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    getListings(query?: string, category?: string, page?: number): Promise<(import("mongoose").Document<unknown, {}, MarketplaceListingDocument, {}, import("mongoose").DefaultSchemaOptions> & MarketplaceListing & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getListing(id: string): Promise<import("mongoose").Document<unknown, {}, MarketplaceListingDocument, {}, import("mongoose").DefaultSchemaOptions> & MarketplaceListing & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    getUserListings(userId: string): Promise<(import("mongoose").Document<unknown, {}, MarketplaceListingDocument, {}, import("mongoose").DefaultSchemaOptions> & MarketplaceListing & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    updateListing(id: string, userId: string, data: any): Promise<(import("mongoose").Document<unknown, {}, MarketplaceListingDocument, {}, import("mongoose").DefaultSchemaOptions> & MarketplaceListing & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    deleteListing(id: string, userId: string): Promise<{
        message: string;
    }>;
}
