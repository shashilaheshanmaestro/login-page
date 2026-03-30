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
exports.PostsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const post_schema_1 = require("./post.schema");
const user_schema_1 = require("../users/user.schema");
let PostsService = class PostsService {
    postModel;
    userModel;
    constructor(postModel, userModel) {
        this.postModel = postModel;
        this.userModel = userModel;
    }
    async createPost(userId, data) {
        const post = await this.postModel.create({
            author: new mongoose_2.Types.ObjectId(userId),
            ...data,
        });
        return post.populate('author', 'firstName lastName avatar');
    }
    async getFeed(userId, page = 1, limit = 20) {
        const user = await this.userModel.findById(userId);
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const friendIds = user.friends.map((id) => id);
        const followingIds = user.following.map((id) => id);
        const feedUserIds = [...new Set([...friendIds, ...followingIds, new mongoose_2.Types.ObjectId(userId)])];
        const posts = await this.postModel
            .find({
            author: { $in: feedUserIds },
            privacy: { $in: ['public', 'friends'] },
        })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('author', 'firstName lastName avatar')
            .populate({
            path: 'comments',
            populate: { path: 'author', select: 'firstName lastName avatar' },
            options: { limit: 3 },
        });
        return posts;
    }
    async getUserPosts(userId, viewerId, page = 1) {
        const limit = 10;
        const query = { author: new mongoose_2.Types.ObjectId(userId) };
        if (userId !== viewerId) {
            query.privacy = { $in: ['public', 'friends'] };
        }
        return this.postModel
            .find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('author', 'firstName lastName avatar')
            .populate({
            path: 'comments',
            populate: { path: 'author', select: 'firstName lastName avatar' },
            options: { limit: 2 },
        });
    }
    async getPost(postId) {
        const post = await this.postModel
            .findById(postId)
            .populate('author', 'firstName lastName avatar')
            .populate({
            path: 'comments',
            populate: { path: 'author', select: 'firstName lastName avatar' },
        });
        if (!post)
            throw new common_1.NotFoundException('Post not found');
        return post;
    }
    async deletePost(postId, userId) {
        const post = await this.postModel.findById(postId);
        if (!post)
            throw new common_1.NotFoundException('Post not found');
        if (post.author.toString() !== userId)
            throw new common_1.ForbiddenException();
        await post.deleteOne();
        return { message: 'Post deleted' };
    }
    async reactToPost(postId, userId, reaction) {
        const userObjId = new mongoose_2.Types.ObjectId(userId);
        const post = await this.postModel.findById(postId);
        if (!post)
            throw new common_1.NotFoundException('Post not found');
        const existingIndex = post.reactions.findIndex((r) => r.user.toString() === userId);
        if (existingIndex >= 0) {
            if (post.reactions[existingIndex].reaction === reaction) {
                post.reactions.splice(existingIndex, 1);
            }
            else {
                post.reactions[existingIndex].reaction = reaction;
            }
        }
        else {
            post.reactions.push({ user: userObjId, reaction });
        }
        await post.save();
        return post;
    }
    async sharePost(postId, userId, content) {
        const originalPost = await this.postModel.findById(postId);
        if (!originalPost)
            throw new common_1.NotFoundException('Post not found');
        const sharedPost = await this.postModel.create({
            author: new mongoose_2.Types.ObjectId(userId),
            content,
            sharedPostId: postId,
            type: 'share',
        });
        await this.postModel.findByIdAndUpdate(postId, {
            $addToSet: { shares: new mongoose_2.Types.ObjectId(userId) },
        });
        return sharedPost.populate('author', 'firstName lastName avatar');
    }
    async getPublicPosts(page = 1) {
        const limit = 20;
        return this.postModel
            .find({ privacy: 'public' })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('author', 'firstName lastName avatar');
    }
};
exports.PostsService = PostsService;
exports.PostsService = PostsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(post_schema_1.Post.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], PostsService);
//# sourceMappingURL=posts.service.js.map