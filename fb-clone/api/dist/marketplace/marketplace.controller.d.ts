import { MarketplaceService } from './marketplace.service';
export declare class MarketplaceController {
    private marketplaceService;
    constructor(marketplaceService: MarketplaceService);
    getListings(query: string, category: string, page: string): Promise<(import("mongoose").Document<unknown, {}, import("./marketplace.schema").MarketplaceListingDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./marketplace.schema").MarketplaceListing & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    createListing(req: any, body: any): Promise<import("mongoose").Document<unknown, {}, import("./marketplace.schema").MarketplaceListingDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./marketplace.schema").MarketplaceListing & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    getMyListings(req: any): Promise<(import("mongoose").Document<unknown, {}, import("./marketplace.schema").MarketplaceListingDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./marketplace.schema").MarketplaceListing & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getListing(id: string): Promise<import("mongoose").Document<unknown, {}, import("./marketplace.schema").MarketplaceListingDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./marketplace.schema").MarketplaceListing & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    updateListing(id: string, req: any, body: any): Promise<(import("mongoose").Document<unknown, {}, import("./marketplace.schema").MarketplaceListingDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./marketplace.schema").MarketplaceListing & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    deleteListing(id: string, req: any): Promise<{
        message: string;
    }>;
}
