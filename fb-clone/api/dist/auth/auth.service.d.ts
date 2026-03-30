import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { User, UserDocument } from '../users/user.schema';
import { RegisterDto, LoginDto } from './auth.dto';
export declare class AuthService {
    private userModel;
    private jwtService;
    constructor(userModel: Model<UserDocument>, jwtService: JwtService);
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
    getMe(userId: string): Promise<(import("mongoose").Document<unknown, {}, UserDocument, {}, import("mongoose").DefaultSchemaOptions> & User & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
