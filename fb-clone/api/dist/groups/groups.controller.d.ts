import { GroupsService } from './groups.service';
export declare class GroupsController {
    private groupsService;
    constructor(groupsService: GroupsService);
    getGroups(req: any): Promise<(import("mongoose").Document<unknown, {}, import("./group.schema").GroupDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./group.schema").Group & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    discoverGroups(query: string): Promise<(import("mongoose").Document<unknown, {}, import("./group.schema").GroupDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./group.schema").Group & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    createGroup(req: any, body: any): Promise<import("mongoose").Document<unknown, {}, import("./group.schema").GroupDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./group.schema").Group & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    getGroup(id: string): Promise<(import("mongoose").Document<unknown, {}, import("./group.schema").GroupDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./group.schema").Group & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    joinGroup(id: string, req: any): Promise<{
        message: string;
    }>;
    leaveGroup(id: string, req: any): Promise<{
        message: string;
    }>;
    postToGroup(id: string, req: any, body: any): Promise<Omit<import("mongoose").Document<unknown, {}, import("../posts/post.schema").PostDocument, {}, import("mongoose").DefaultSchemaOptions> & import("../posts/post.schema").Post & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }, never>>;
    getGroupPosts(id: string): Promise<import("mongoose").Types.ObjectId[]>;
}
