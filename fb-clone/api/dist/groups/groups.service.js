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
exports.GroupsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const group_schema_1 = require("./group.schema");
const post_schema_1 = require("../posts/post.schema");
let GroupsService = class GroupsService {
    groupModel;
    postModel;
    constructor(groupModel, postModel) {
        this.groupModel = groupModel;
        this.postModel = postModel;
    }
    async createGroup(userId, data) {
        const userObjId = new mongoose_2.Types.ObjectId(userId);
        return this.groupModel.create({
            admin: userObjId,
            members: [userObjId],
            ...data,
        });
    }
    async getGroups(userId) {
        return this.groupModel
            .find({ members: new mongoose_2.Types.ObjectId(userId) })
            .populate('admin', 'firstName lastName avatar');
    }
    async discoverGroups(query) {
        const filter = { privacy: 'public' };
        if (query) {
            filter.name = { $regex: query, $options: 'i' };
        }
        return this.groupModel.find(filter).limit(20).populate('admin', 'firstName lastName avatar');
    }
    async getGroup(groupId) {
        return this.groupModel
            .findById(groupId)
            .populate('admin', 'firstName lastName avatar')
            .populate('members', 'firstName lastName avatar');
    }
    async joinGroup(groupId, userId) {
        const group = await this.groupModel.findById(groupId);
        if (!group)
            throw new common_1.NotFoundException('Group not found');
        const userObjId = new mongoose_2.Types.ObjectId(userId);
        if (group.privacy === 'public') {
            await this.groupModel.findByIdAndUpdate(groupId, {
                $addToSet: { members: userObjId },
            });
        }
        else {
            await this.groupModel.findByIdAndUpdate(groupId, {
                $addToSet: { pendingMembers: userObjId },
            });
        }
        return { message: 'Joined group' };
    }
    async leaveGroup(groupId, userId) {
        await this.groupModel.findByIdAndUpdate(groupId, {
            $pull: { members: new mongoose_2.Types.ObjectId(userId) },
        });
        return { message: 'Left group' };
    }
    async postToGroup(groupId, userId, content, images) {
        const group = await this.groupModel.findById(groupId);
        if (!group)
            throw new common_1.NotFoundException('Group not found');
        const isMember = group.members.some((m) => m.toString() === userId);
        if (!isMember)
            throw new common_1.ForbiddenException('Not a member');
        const post = await this.postModel.create({
            author: new mongoose_2.Types.ObjectId(userId),
            content,
            images,
            privacy: 'friends',
        });
        await this.groupModel.findByIdAndUpdate(groupId, {
            $addToSet: { posts: post._id },
        });
        return post.populate('author', 'firstName lastName avatar');
    }
    async getGroupPosts(groupId) {
        const group = await this.groupModel.findById(groupId).populate({
            path: 'posts',
            populate: { path: 'author', select: 'firstName lastName avatar' },
            options: { sort: { createdAt: -1 }, limit: 20 },
        });
        if (!group)
            throw new common_1.NotFoundException('Group not found');
        return group.posts;
    }
};
exports.GroupsService = GroupsService;
exports.GroupsService = GroupsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(group_schema_1.Group.name)),
    __param(1, (0, mongoose_1.InjectModel)(post_schema_1.Post.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], GroupsService);
//# sourceMappingURL=groups.service.js.map