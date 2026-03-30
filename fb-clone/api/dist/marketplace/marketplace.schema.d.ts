import { Document, Types } from 'mongoose';
export type MarketplaceListingDocument = MarketplaceListing & Document;
export declare class MarketplaceListing {
    seller: Types.ObjectId;
    title: string;
    description: string;
    price: number;
    currency: string;
    images: string[];
    category: string;
    condition: string;
    location: string;
    status: string;
}
export declare const MarketplaceListingSchema: import("mongoose").Schema<MarketplaceListing, import("mongoose").Model<MarketplaceListing, any, any, any, (Document<unknown, any, MarketplaceListing, any, import("mongoose").DefaultSchemaOptions> & MarketplaceListing & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, MarketplaceListing, any, import("mongoose").DefaultSchemaOptions> & MarketplaceListing & {
    _id: Types.ObjectId;
} & {
    __v: number;
}), any, MarketplaceListing>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, MarketplaceListing, Document<unknown, {}, MarketplaceListing, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<MarketplaceListing & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    seller?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, MarketplaceListing, Document<unknown, {}, MarketplaceListing, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<MarketplaceListing & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, MarketplaceListing, Document<unknown, {}, MarketplaceListing, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<MarketplaceListing & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string, MarketplaceListing, Document<unknown, {}, MarketplaceListing, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<MarketplaceListing & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    price?: import("mongoose").SchemaDefinitionProperty<number, MarketplaceListing, Document<unknown, {}, MarketplaceListing, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<MarketplaceListing & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    currency?: import("mongoose").SchemaDefinitionProperty<string, MarketplaceListing, Document<unknown, {}, MarketplaceListing, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<MarketplaceListing & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    images?: import("mongoose").SchemaDefinitionProperty<string[], MarketplaceListing, Document<unknown, {}, MarketplaceListing, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<MarketplaceListing & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    category?: import("mongoose").SchemaDefinitionProperty<string, MarketplaceListing, Document<unknown, {}, MarketplaceListing, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<MarketplaceListing & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    condition?: import("mongoose").SchemaDefinitionProperty<string, MarketplaceListing, Document<unknown, {}, MarketplaceListing, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<MarketplaceListing & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    location?: import("mongoose").SchemaDefinitionProperty<string, MarketplaceListing, Document<unknown, {}, MarketplaceListing, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<MarketplaceListing & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, MarketplaceListing, Document<unknown, {}, MarketplaceListing, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<MarketplaceListing & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, MarketplaceListing>;
