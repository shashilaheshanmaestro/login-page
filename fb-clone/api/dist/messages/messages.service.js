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
exports.MessagesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const message_schema_1 = require("./message.schema");
let MessagesService = class MessagesService {
    messageModel;
    conversationModel;
    constructor(messageModel, conversationModel) {
        this.messageModel = messageModel;
        this.conversationModel = conversationModel;
    }
    async getOrCreateConversation(userId1, userId2) {
        const u1 = new mongoose_2.Types.ObjectId(userId1);
        const u2 = new mongoose_2.Types.ObjectId(userId2);
        let conversation = await this.conversationModel.findOne({
            isGroup: false,
            participants: { $all: [u1, u2], $size: 2 },
        });
        if (!conversation) {
            conversation = await this.conversationModel.create({
                participants: [u1, u2],
                isGroup: false,
            });
        }
        return conversation.populate('participants', 'firstName lastName avatar lastSeen');
    }
    async getUserConversations(userId) {
        const userObjId = new mongoose_2.Types.ObjectId(userId);
        return this.conversationModel
            .find({ participants: userObjId })
            .sort({ updatedAt: -1 })
            .populate('participants', 'firstName lastName avatar lastSeen')
            .populate({
            path: 'lastMessage',
            populate: { path: 'sender', select: 'firstName lastName' },
        });
    }
    async getMessages(conversationId, page = 1) {
        const limit = 30;
        return this.messageModel
            .find({ conversation: new mongoose_2.Types.ObjectId(conversationId) })
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('sender', 'firstName lastName avatar')
            .then((msgs) => msgs.reverse());
    }
    async sendMessage(conversationId, senderId, content, type = 'text') {
        const msg = await this.messageModel.create({
            conversation: new mongoose_2.Types.ObjectId(conversationId),
            sender: new mongoose_2.Types.ObjectId(senderId),
            content,
            type,
        });
        await this.conversationModel.findByIdAndUpdate(conversationId, {
            lastMessage: msg._id,
            updatedAt: new Date(),
        });
        return msg.populate('sender', 'firstName lastName avatar');
    }
    async markMessagesRead(conversationId, userId) {
        const userObjId = new mongoose_2.Types.ObjectId(userId);
        await this.messageModel.updateMany({
            conversation: new mongoose_2.Types.ObjectId(conversationId),
            sender: { $ne: userObjId },
            readBy: { $ne: userObjId },
        }, { $addToSet: { readBy: userObjId } });
        return { message: 'Messages marked as read' };
    }
    async createGroupConversation(name, participants, creatorId) {
        const participantIds = participants.map((id) => new mongoose_2.Types.ObjectId(id));
        participantIds.push(new mongoose_2.Types.ObjectId(creatorId));
        const conversation = await this.conversationModel.create({
            participants: participantIds,
            isGroup: true,
            groupName: name,
            groupAvatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`,
        });
        return conversation.populate('participants', 'firstName lastName avatar');
    }
};
exports.MessagesService = MessagesService;
exports.MessagesService = MessagesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(message_schema_1.Message.name)),
    __param(1, (0, mongoose_1.InjectModel)(message_schema_1.Conversation.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], MessagesService);
//# sourceMappingURL=messages.service.js.map