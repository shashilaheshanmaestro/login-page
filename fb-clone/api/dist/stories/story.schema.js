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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorySchema = exports.Story = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Story = class Story {
    author;
    content;
    mediaUrl;
    mediaType;
    backgroundColor;
    textContent;
    viewers;
    expiresAt;
};
exports.Story = Story;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Story.prototype, "author", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], Story.prototype, "content", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], Story.prototype, "mediaUrl", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'image' }),
    __metadata("design:type", String)
], Story.prototype, "mediaType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '#1877F2' }),
    __metadata("design:type", String)
], Story.prototype, "backgroundColor", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], Story.prototype, "textContent", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.Types.ObjectId, ref: 'User' }], default: [] }),
    __metadata("design:type", Array)
], Story.prototype, "viewers", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) }),
    __metadata("design:type", Date)
], Story.prototype, "expiresAt", void 0);
exports.Story = Story = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Story);
exports.StorySchema = mongoose_1.SchemaFactory.createForClass(Story);
//# sourceMappingURL=story.schema.js.map