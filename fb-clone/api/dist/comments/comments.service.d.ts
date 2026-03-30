import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from './comment.schema';
import { PostDocument } from '../posts/post.schema';
export declare class CommentsService {
    private commentModel;
    private postModel;
    constructor(commentModel: Model<CommentDocument>, postModel: Model<PostDocument>);
    addComment(postId: string, userId: string, content: string, parentCommentId?: string): Promise<Omit<import("mongoose").Document<unknown, {}, CommentDocument, {}, import("mongoose").DefaultSchemaOptions> & Comment & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }, never>>;
    getComments(postId: string): Promise<(import("mongoose").Document<unknown, {}, CommentDocument, {}, import("mongoose").DefaultSchemaOptions> & Comment & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    deleteComment(commentId: string, userId: string): Promise<{
        message: string;
    }>;
    reactToComment(commentId: string, userId: string, reaction: string): Promise<import("mongoose").Document<unknown, {}, CommentDocument, {}, import("mongoose").DefaultSchemaOptions> & Comment & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
}
