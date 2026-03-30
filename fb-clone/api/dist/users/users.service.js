"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("./user.schema");
let UsersService = class UsersService {
    userModel;
    constructor(userModel) {
        this.userModel = userModel;
    }
    async findById(id) {
        const user = await this.userModel.findById(id).select('-passwordHash');
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
    async findByIdPopulated(id) {
        return this.userModel
            .findById(id)
            .select('-passwordHash')
            .populate('friends', 'firstName lastName avatar')
            .populate('following', 'firstName lastName avatar')
            .populate('followers', 'firstName lastName avatar');
    }
    async updateProfile(userId, updateData) {
        return this.userModel
            .findByIdAndUpdate(userId, updateData, { new: true })
            .select('-passwordHash');
    }
    async searchUsers(query, currentUserId) {
        return this.userModel
            .find({
            _id: { $ne: currentUserId },
            $or: [
                { firstName: { $regex: query, $options: 'i' } },
                { lastName: { $regex: query, $options: 'i' } },
                { email: { $regex: query, $options: 'i' } },
            ],
        })
            .select('-passwordHash')
            .limit(20);
    }
    async sendFriendRequest(fromId, toId) {
        const fromUser = await this.userModel.findById(fromId);
        const toUser = await this.userModel.findById(toId);
        if (!fromUser || !toUser)
            throw new common_1.NotFoundException('User not found');
        const toObjId = new mongoose_2.Types.ObjectId(toId);
        const fromObjId = new mongoose_2.Types.ObjectId(fromId);
        if (!fromUser.friendRequestsSent.some((id) => id.equals(toObjId))) {
            await this.userModel.findByIdAndUpdate(fromId, {
                $addToSet: { friendRequestsSent: toObjId },
            });
        }
        if (!toUser.friendRequestsReceived.some((id) => id.equals(fromObjId))) {
            await this.userModel.findByIdAndUpdate(toId, {
                $addToSet: { friendRequestsReceived: fromObjId },
            });
        }
        return { message: 'Friend request sent' };
    }
    async acceptFriendRequest(userId, fromId) {
        const userObjId = new mongoose_2.Types.ObjectId(userId);
        const fromObjId = new mongoose_2.Types.ObjectId(fromId);
        await this.userModel.findByIdAndUpdate(userId, {
            $addToSet: { friends: fromObjId },
            $pull: { friendRequestsReceived: fromObjId },
        });
        await this.userModel.findByIdAndUpdate(fromId, {
            $addToSet: { friends: userObjId },
            $pull: { friendRequestsSent: userObjId },
        });
        return { message: 'Friend request accepted' };
    }
    async declineFriendRequest(userId, fromId) {
        const fromObjId = new mongoose_2.Types.ObjectId(fromId);
        const userObjId = new mongoose_2.Types.ObjectId(userId);
        await this.userModel.findByIdAndUpdate(userId, {
            $pull: { friendRequestsReceived: fromObjId },
        });
        await this.userModel.findByIdAndUpdate(fromId, {
            $pull: { friendRequestsSent: userObjId },
        });
        return { message: 'Friend request declined' };
    }
    async unfriend(userId, friendId) {
        const friendObjId = new mongoose_2.Types.ObjectId(friendId);
        const userObjId = new mongoose_2.Types.ObjectId(userId);
        await this.userModel.findByIdAndUpdate(userId, {
            $pull: { friends: friendObjId },
        });
        await this.userModel.findByIdAndUpdate(friendId, {
            $pull: { friends: userObjId },
        });
        return { message: 'Unfriended' };
    }
    async followUser(userId, targetId) {
        const targetObjId = new mongoose_2.Types.ObjectId(targetId);
        const userObjId = new mongoose_2.Types.ObjectId(userId);
        await this.userModel.findByIdAndUpdate(userId, {
            $addToSet: { following: targetObjId },
        });
        await this.userModel.findByIdAndUpdate(targetId, {
            $addToSet: { followers: userObjId },
        });
        return { message: 'Following' };
    }
    async unfollowUser(userId, targetId) {
        const targetObjId = new mongoose_2.Types.ObjectId(targetId);
        const userObjId = new mongoose_2.Types.ObjectId(userId);
        await this.userModel.findByIdAndUpdate(userId, {
            $pull: { following: targetObjId },
        });
        await this.userModel.findByIdAndUpdate(targetId, {
            $pull: { followers: userObjId },
        });
        return { message: 'Unfollowed' };
    }
    async getFriendSuggestions(userId) {
        const user = await this.userModel.findById(userId);
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const excludeIds = [
            new mongoose_2.Types.ObjectId(userId),
            ...user.friends,
            ...user.friendRequestsSent,
            ...user.friendRequestsReceived,
        ];
        return this.userModel
            .find({ _id: { $nin: excludeIds } })
            .select('-passwordHash')
            .limit(10);
    }
    async getFriendRequests(userId) {
        return this.userModel
            .findById(userId)
            .populate('friendRequestsReceived', 'firstName lastName avatar');
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], UsersService);
//# sourceMappingURL=users.service.js.map