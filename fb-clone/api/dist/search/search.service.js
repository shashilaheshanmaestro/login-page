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
exports.SearchService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("../users/user.schema");
const post_schema_1 = require("../posts/post.schema");
const group_schema_1 = require("../groups/group.schema");
let SearchService = class SearchService {
    userModel;
    postModel;
    groupModel;
    constructor(userModel, postModel, groupModel) {
        this.userModel = userModel;
        this.postModel = postModel;
        this.groupModel = groupModel;
    }
    async search(query, type) {
        const results = {};
        if (!type || type === 'people') {
            results.people = await this.userModel
                .find({
                $or: [
                    { firstName: { $regex: query, $options: 'i' } },
                    { lastName: { $regex: query, $options: 'i' } },
                ],
            })
                .select('-passwordHash')
                .limit(10);
        }
        if (!type || type === 'posts') {
            results.posts = await this.postModel
                .find({
                content: { $regex: query, $options: 'i' },
                privacy: 'public',
            })
                .populate('author', 'firstName lastName avatar')
                .limit(10);
        }
        if (!type || type === 'groups') {
            results.groups = await this.groupModel
                .find({
                name: { $regex: query, $options: 'i' },
                privacy: 'public',
            })
                .populate('admin', 'firstName lastName avatar')
                .limit(10);
        }
        return results;
    }
};
exports.SearchService = SearchService;
exports.SearchService = SearchService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(post_schema_1.Post.name)),
    __param(2, (0, mongoose_1.InjectModel)(group_schema_1.Group.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], SearchService);
//# sourceMappingURL=search.service.js.map