import { Model, Types } from 'mongoose';
import { Group, GroupDocument } from './group.schema';
import { Post, PostDocument } from '../posts/post.schema';
export declare class GroupsService {
    private groupModel;
    private postModel;
    constructor(groupModel: Model<GroupDocument>, postModel: Model<PostDocument>);
    createGroup(userId: string, data: any): Promise<import("mongoose").Document<unknown, {}, GroupDocument, {}, import("mongoose").DefaultSchemaOptions> & Group & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    getGroups(userId: string): Promise<(import("mongoose").Document<unknown, {}, GroupDocument, {}, import("mongoose").DefaultSchemaOptions> & Group & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    discoverGroups(query?: string): Promise<(import("mongoose").Document<unknown, {}, GroupDocument, {}, import("mongoose").DefaultSchemaOptions> & Group & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getGroup(groupId: string): Promise<(import("mongoose").Document<unknown, {}, GroupDocument, {}, import("mongoose").DefaultSchemaOptions> & Group & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    joinGroup(groupId: string, userId: string): Promise<{
        message: string;
    }>;
    leaveGroup(groupId: string, userId: string): Promise<{
        message: string;
    }>;
    postToGroup(groupId: string, userId: string, content: string, images: string[]): Promise<Omit<import("mongoose").Document<unknown, {}, PostDocument, {}, import("mongoose").DefaultSchemaOptions> & Post & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }, never>>;
    getGroupPosts(groupId: string): Promise<Types.ObjectId[]>;
}
