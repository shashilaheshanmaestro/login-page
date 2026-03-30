import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Story, StoryDocument } from './story.schema';
import { User, UserDocument } from '../users/user.schema';

@Injectable()
export class StoriesService {
  constructor(
    @InjectModel(Story.name) private storyModel: Model<StoryDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async createStory(userId: string, data: any) {
    return this.storyModel.create({
      author: new Types.ObjectId(userId),
      ...data,
    });
  }

  async getStories(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) return [];

    const friendIds = user.friends.map((id) => id);
    const followingIds = user.following.map((id) => id);
    const visibleUserIds = [...new Set([...friendIds, ...followingIds, new Types.ObjectId(userId)])];

    const stories = await this.storyModel
      .find({
        author: { $in: visibleUserIds },
        expiresAt: { $gt: new Date() },
      })
      .sort({ createdAt: -1 })
      .populate('author', 'firstName lastName avatar');

    const grouped: Record<string, any> = {};
    for (const story of stories) {
      const authorId = (story.author as any)._id.toString();
      if (!grouped[authorId]) {
        grouped[authorId] = { author: story.author, stories: [] };
      }
      grouped[authorId].stories.push(story);
    }

    return Object.values(grouped);
  }

  async viewStory(storyId: string, userId: string) {
    return this.storyModel.findByIdAndUpdate(
      storyId,
      { $addToSet: { viewers: new Types.ObjectId(userId) } },
      { new: true },
    );
  }

  async deleteStory(storyId: string, userId: string) {
    return this.storyModel.findOneAndDelete({
      _id: storyId,
      author: new Types.ObjectId(userId),
    });
  }
}
