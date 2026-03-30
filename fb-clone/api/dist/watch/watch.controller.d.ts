import { WatchService } from './watch.service';
export declare class WatchController {
    private watchService;
    constructor(watchService: WatchService);
    getVideos(page: string): Promise<(import("mongoose").Document<unknown, {}, import("../posts/post.schema").PostDocument, {}, import("mongoose").DefaultSchemaOptions> & import("../posts/post.schema").Post & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    uploadVideo(req: any, body: any): Promise<import("mongoose").Document<unknown, {}, import("../posts/post.schema").PostDocument, {}, import("mongoose").DefaultSchemaOptions> & import("../posts/post.schema").Post & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
}
