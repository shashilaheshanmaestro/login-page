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
exports.StoriesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const story_schema_1 = require("./story.schema");
const user_schema_1 = require("../users/user.schema");
let StoriesService = class StoriesService {
    storyModel;
    userModel;
    constructor(storyModel, userModel) {
        this.storyModel = storyModel;
        this.userModel = userModel;
    }
    async createStory(userId, data) {
        return this.storyModel.create({
            author: new mongoose_2.Types.ObjectId(userId),
            ...data,
        });
    }
    async getStories(userId) {
        const user = await this.userModel.findById(userId);
        if (!user)
            return [];
        const friendIds = user.friends.map((id) => id);
        const followingIds = user.following.map((id) => id);
        const visibleUserIds = [...new Set([...friendIds, ...followingIds, new mongoose_2.Types.ObjectId(userId)])];
        const stories = await this.storyModel
            .find({
            author: { $in: visibleUserIds },
            expiresAt: { $gt: new Date() },
        })
            .sort({ createdAt: -1 })
            .populate('author', 'firstName lastName avatar');
        const grouped = {};
        for (const story of stories) {
            const authorId = story.author._id.toString();
            if (!grouped[authorId]) {
                grouped[authorId] = { author: story.author, stories: [] };
            }
            grouped[authorId].stories.push(story);
        }
        return Object.values(grouped);
    }
    async viewStory(storyId, userId) {
        return this.storyModel.findByIdAndUpdate(storyId, { $addToSet: { viewers: new mongoose_2.Types.ObjectId(userId) } }, { new: true });
    }
    async deleteStory(storyId, userId) {
        return this.storyModel.findOneAndDelete({
            _id: storyId,
            author: new mongoose_2.Types.ObjectId(userId),
        });
    }
};
exports.StoriesService = StoriesService;
exports.StoriesService = StoriesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(story_schema_1.Story.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], StoriesService);
//# sourceMappingURL=stories.service.js.map