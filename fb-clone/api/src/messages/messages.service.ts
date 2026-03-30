import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Message, MessageDocument, Conversation, ConversationDocument } from './message.schema';

@Injectable()
export class MessagesService {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
    @InjectModel(Conversation.name) private conversationModel: Model<ConversationDocument>,
  ) {}

  async getOrCreateConversation(userId1: string, userId2: string) {
    const u1 = new Types.ObjectId(userId1);
    const u2 = new Types.ObjectId(userId2);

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

  async getUserConversations(userId: string) {
    const userObjId = new Types.ObjectId(userId);
    return this.conversationModel
      .find({ participants: userObjId })
      .sort({ updatedAt: -1 })
      .populate('participants', 'firstName lastName avatar lastSeen')
      .populate({
        path: 'lastMessage',
        populate: { path: 'sender', select: 'firstName lastName' },
      });
  }

  async getMessages(conversationId: string, page = 1) {
    const limit = 30;
    return this.messageModel
      .find({ conversation: new Types.ObjectId(conversationId) })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('sender', 'firstName lastName avatar')
      .then((msgs) => msgs.reverse());
  }

  async sendMessage(conversationId: string, senderId: string, content: string, type = 'text') {
    const msg = await this.messageModel.create({
      conversation: new Types.ObjectId(conversationId),
      sender: new Types.ObjectId(senderId),
      content,
      type,
    });

    await this.conversationModel.findByIdAndUpdate(conversationId, {
      lastMessage: msg._id,
      updatedAt: new Date(),
    });

    return msg.populate('sender', 'firstName lastName avatar');
  }

  async markMessagesRead(conversationId: string, userId: string) {
    const userObjId = new Types.ObjectId(userId);
    await this.messageModel.updateMany(
      {
        conversation: new Types.ObjectId(conversationId),
        sender: { $ne: userObjId },
        readBy: { $ne: userObjId },
      },
      { $addToSet: { readBy: userObjId } },
    );
    return { message: 'Messages marked as read' };
  }

  async createGroupConversation(name: string, participants: string[], creatorId: string) {
    const participantIds = participants.map((id) => new Types.ObjectId(id));
    participantIds.push(new Types.ObjectId(creatorId));

    const conversation = await this.conversationModel.create({
      participants: participantIds,
      isGroup: true,
      groupName: name,
      groupAvatar: `https://i.pravatar.cc/150?img=${Math.floor(Math.random() * 70)}`,
    });

    return conversation.populate('participants', 'firstName lastName avatar');
  }
}
