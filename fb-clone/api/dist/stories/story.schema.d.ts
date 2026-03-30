import { Document, Types } from 'mongoose';
export type StoryDocument = Story & Document;
export declare class Story {
    author: Types.ObjectId;
    content: string;
    mediaUrl: string;
    mediaType: string;
    backgroundColor: string;
    textContent: string;
    viewers: Types.ObjectId[];
    expiresAt: Date;
}
export declare const StorySchema: import("mongoose").Schema<Story, import("mongoose").Model<Story, any, any, any, (Document<unknown, any, Story, any, import("mongoose").DefaultSchemaOptions> & Story & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, Story, any, import("mongoose").DefaultSchemaOptions> & Story & {
    _id: Types.ObjectId;
} & {
    __v: number;
}), any, Story>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Story, Document<unknown, {}, Story, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Story & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    author?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Story, Document<unknown, {}, Story, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Story & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    content?: import("mongoose").SchemaDefinitionProperty<string, Story, Document<unknown, {}, Story, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Story & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    mediaUrl?: import("mongoose").SchemaDefinitionProperty<string, Story, Document<unknown, {}, Story, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Story & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    mediaType?: import("mongoose").SchemaDefinitionProperty<string, Story, Document<unknown, {}, Story, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Story & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    backgroundColor?: import("mongoose").SchemaDefinitionProperty<string, Story, Document<unknown, {}, Story, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Story & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    textContent?: import("mongoose").SchemaDefinitionProperty<string, Story, Document<unknown, {}, Story, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Story & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    viewers?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], Story, Document<unknown, {}, Story, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Story & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    expiresAt?: import("mongoose").SchemaDefinitionProperty<Date, Story, Document<unknown, {}, Story, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Story & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, Story>;
