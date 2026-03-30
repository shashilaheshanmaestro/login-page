import { StoriesService } from './stories.service';
export declare class StoriesController {
    private storiesService;
    constructor(storiesService: StoriesService);
    createStory(req: any, body: any): Promise<import("mongoose").Document<unknown, {}, import("./story.schema").StoryDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./story.schema").Story & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    getStories(req: any): Promise<any[]>;
    viewStory(id: string, req: any): Promise<(import("mongoose").Document<unknown, {}, import("./story.schema").StoryDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./story.schema").Story & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    deleteStory(id: string, req: any): Promise<(import("mongoose").Document<unknown, {}, import("./story.schema").StoryDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./story.schema").Story & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
