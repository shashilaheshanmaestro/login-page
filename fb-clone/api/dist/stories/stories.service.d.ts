import { Model, Types } from 'mongoose';
import { Story, StoryDocument } from './story.schema';
import { UserDocument } from '../users/user.schema';
export declare class StoriesService {
    private storyModel;
    private userModel;
    constructor(storyModel: Model<StoryDocument>, userModel: Model<UserDocument>);
    createStory(userId: string, data: any): Promise<import("mongoose").Document<unknown, {}, StoryDocument, {}, import("mongoose").DefaultSchemaOptions> & Story & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    getStories(userId: string): Promise<any[]>;
    viewStory(storyId: string, userId: string): Promise<(import("mongoose").Document<unknown, {}, StoryDocument, {}, import("mongoose").DefaultSchemaOptions> & Story & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    deleteStory(storyId: string, userId: string): Promise<(import("mongoose").Document<unknown, {}, StoryDocument, {}, import("mongoose").DefaultSchemaOptions> & Story & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
