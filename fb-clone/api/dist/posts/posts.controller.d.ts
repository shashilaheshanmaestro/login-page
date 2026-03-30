import { PostsService } from './posts.service';
export declare class PostsController {
    private postsService;
    constructor(postsService: PostsService);
    createPost(req: any, body: any): Promise<Omit<import("mongoose").Document<unknown, {}, import("./post.schema").PostDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./post.schema").Post & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }, never>>;
    getFeed(req: any, page: string): Promise<(import("mongoose").Document<unknown, {}, import("./post.schema").PostDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./post.schema").Post & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getPublicPosts(page: string): Promise<(import("mongoose").Document<unknown, {}, import("./post.schema").PostDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./post.schema").Post & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getUserPosts(userId: string, req: any, page: string): Promise<(import("mongoose").Document<unknown, {}, import("./post.schema").PostDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./post.schema").Post & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getPost(id: string): Promise<import("mongoose").Document<unknown, {}, import("./post.schema").PostDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./post.schema").Post & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    deletePost(id: string, req: any): Promise<{
        message: string;
    }>;
    reactToPost(id: string, req: any, body: any): Promise<import("mongoose").Document<unknown, {}, import("./post.schema").PostDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./post.schema").Post & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    sharePost(id: string, req: any, body: any): Promise<Omit<import("mongoose").Document<unknown, {}, import("./post.schema").PostDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./post.schema").Post & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }, never>>;
}
