import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Post, PostDocument } from '../posts/post.schema';

@Injectable()
export class WatchService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
  ) {}

  async getVideos(page = 1) {
    const limit = 20;
    return this.postModel
      .find({ videoUrl: { $ne: '' }, type: { $in: ['post', 'video'] } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', 'firstName lastName avatar');
  }

  async uploadVideo(userId: string, data: any) {
    return this.postModel.create({
      author: new Types.ObjectId(userId),
      videoUrl: data.videoUrl,
      content: data.content || '',
      privacy: data.privacy || 'public',
      type: 'video',
    });
  }
}
