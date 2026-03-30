import { AuthService } from './auth.service';
import { RegisterDto, LoginDto } from './auth.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    register(dto: RegisterDto): Promise<{
        token: string;
        user: {
            firstName: string;
            lastName: string;
            email: string;
            bio: string;
            location: string;
            website: string;
            work: string;
            education: string;
            avatar: string;
            coverPhoto: string;
            friends: import("mongoose").Types.ObjectId[];
            friendRequestsSent: import("mongoose").Types.ObjectId[];
            friendRequestsReceived: import("mongoose").Types.ObjectId[];
            following: import("mongoose").Types.ObjectId[];
            followers: import("mongoose").Types.ObjectId[];
            isVerified: boolean;
            privacyLevel: string;
            dateOfBirth: Date;
            gender: string;
            isActive: boolean;
            lastSeen: Date;
            _id: import("mongoose").Types.ObjectId;
            $locals: Record<string, unknown>;
            $op: "save" | "validate" | "remove" | null;
            $where: Record<string, unknown>;
            baseModelName?: string;
            collection: import("mongoose").Collection;
            db: import("mongoose").Connection;
            errors?: import("mongoose").Error.ValidationError;
            isNew: boolean;
            schema: import("mongoose").Schema;
            __v: number;
        };
    }>;
    login(dto: LoginDto): Promise<{
        token: string;
        user: {
            firstName: string;
            lastName: string;
            email: string;
            bio: string;
            location: string;
            website: string;
            work: string;
            education: string;
            avatar: string;
            coverPhoto: string;
            friends: import("mongoose").Types.ObjectId[];
            friendRequestsSent: import("mongoose").Types.ObjectId[];
            friendRequestsReceived: import("mongoose").Types.ObjectId[];
            following: import("mongoose").Types.ObjectId[];
            followers: import("mongoose").Types.ObjectId[];
            isVerified: boolean;
            privacyLevel: string;
            dateOfBirth: Date;
            gender: string;
            isActive: boolean;
            lastSeen: Date;
            _id: import("mongoose").Types.ObjectId;
            $locals: Record<string, unknown>;
            $op: "save" | "validate" | "remove" | null;
            $where: Record<string, unknown>;
            baseModelName?: string;
            collection: import("mongoose").Collection;
            db: import("mongoose").Connection;
            errors?: import("mongoose").Error.ValidationError;
            isNew: boolean;
            schema: import("mongoose").Schema;
            __v: number;
        };
    }>;
    getMe(req: any): Promise<(import("mongoose").Document<unknown, {}, import("../users/user.schema").UserDocument, {}, import("mongoose").DefaultSchemaOptions> & import("../users/user.schema").User & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
