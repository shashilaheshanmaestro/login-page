import { CommentsService } from './comments.service';
export declare class CommentsController {
    private commentsService;
    constructor(commentsService: CommentsService);
    addComment(postId: string, req: any, body: any): Promise<Omit<import("mongoose").Document<unknown, {}, import("./comment.schema").CommentDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./comment.schema").Comment & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }, never>>;
    getComments(postId: string): Promise<(import("mongoose").Document<unknown, {}, import("./comment.schema").CommentDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./comment.schema").Comment & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    deleteComment(id: string, req: any): Promise<{
        message: string;
    }>;
    reactToComment(id: string, req: any, body: any): Promise<import("mongoose").Document<unknown, {}, import("./comment.schema").CommentDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./comment.schema").Comment & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
}
