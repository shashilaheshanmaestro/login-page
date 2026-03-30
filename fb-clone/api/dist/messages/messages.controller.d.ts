import { MessagesService } from './messages.service';
export declare class MessagesController {
    private messagesService;
    constructor(messagesService: MessagesService);
    getConversations(req: any): Promise<(import("mongoose").Document<unknown, {}, import("./message.schema").ConversationDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./message.schema").Conversation & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getOrCreateConversation(req: any, userId: string): Promise<Omit<import("mongoose").Document<unknown, {}, import("./message.schema").ConversationDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./message.schema").Conversation & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }, never>>;
    createGroup(req: any, body: any): Promise<Omit<import("mongoose").Document<unknown, {}, import("./message.schema").ConversationDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./message.schema").Conversation & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }, never>>;
    getMessages(id: string, page: string): Promise<(import("mongoose").Document<unknown, {}, import("./message.schema").MessageDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./message.schema").Message & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    sendMessage(id: string, req: any, body: any): Promise<Omit<import("mongoose").Document<unknown, {}, import("./message.schema").MessageDocument, {}, import("mongoose").DefaultSchemaOptions> & import("./message.schema").Message & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }, never>>;
    markRead(id: string, req: any): Promise<{
        message: string;
    }>;
}
