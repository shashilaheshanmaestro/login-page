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
exports.CommentsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const comment_schema_1 = require("./comment.schema");
const post_schema_1 = require("../posts/post.schema");
let CommentsService = class CommentsService {
    commentModel;
    postModel;
    constructor(commentModel, postModel) {
        this.commentModel = commentModel;
        this.postModel = postModel;
    }
    async addComment(postId, userId, content, parentCommentId) {
        const comment = await this.commentModel.create({
            post: new mongoose_2.Types.ObjectId(postId),
            author: new mongoose_2.Types.ObjectId(userId),
            content,
            parentComment: parentCommentId ? new mongoose_2.Types.ObjectId(parentCommentId) : null,
        });
        await this.postModel.findByIdAndUpdate(postId, {
            $addToSet: { comments: comment._id },
        });
        if (parentCommentId) {
            await this.commentModel.findByIdAndUpdate(parentCommentId, {
                $addToSet: { replies: comment._id },
            });
        }
        return comment.populate('author', 'firstName lastName avatar');
    }
    async getComments(postId) {
        return this.commentModel
            .find({ post: new mongoose_2.Types.ObjectId(postId), parentComment: null })
            .sort({ createdAt: -1 })
            .populate('author', 'firstName lastName avatar')
            .populate({
            path: 'replies',
            populate: { path: 'author', select: 'firstName lastName avatar' },
        });
    }
    async deleteComment(commentId, userId) {
        const comment = await this.commentModel.findById(commentId);
        if (!comment)
            throw new common_1.NotFoundException('Comment not found');
        if (comment.author.toString() !== userId)
            throw new common_1.ForbiddenException();
        await this.postModel.findByIdAndUpdate(comment.post, {
            $pull: { comments: comment._id },
        });
        await comment.deleteOne();
        return { message: 'Comment deleted' };
    }
    async reactToComment(commentId, userId, reaction) {
        const userObjId = new mongoose_2.Types.ObjectId(userId);
        const comment = await this.commentModel.findById(commentId);
        if (!comment)
            throw new common_1.NotFoundException('Comment not found');
        const existingIndex = comment.reactions.findIndex((r) => r.user.toString() === userId);
        if (existingIndex >= 0) {
            if (comment.reactions[existingIndex].reaction === reaction) {
                comment.reactions.splice(existingIndex, 1);
            }
            else {
                comment.reactions[existingIndex].reaction = reaction;
            }
        }
        else {
            comment.reactions.push({ user: userObjId, reaction });
        }
        await comment.save();
        return comment;
    }
};
exports.CommentsService = CommentsService;
exports.CommentsService = CommentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(comment_schema_1.Comment.name)),
    __param(1, (0, mongoose_1.InjectModel)(post_schema_1.Post.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], CommentsService);
//# sourceMappingURL=comments.service.js.map