import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Post, PostDocument } from './post.schema';
import { User, UserDocument } from '../users/user.schema';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async createPost(userId: string, data: any) {
    const post = await this.postModel.create({
      author: new Types.ObjectId(userId),
      ...data,
    });
    return post.populate('author', 'firstName lastName avatar');
  }

  async getFeed(userId: string, page = 1, limit = 20) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const friendIds = user.friends.map((id) => id);
    const followingIds = user.following.map((id) => id);
    const feedUserIds = [...new Set([...friendIds, ...followingIds, new Types.ObjectId(userId)])];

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

  async getUserPosts(userId: string, viewerId: string, page = 1) {
    const limit = 10;
    const query: any = { author: new Types.ObjectId(userId) };
    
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

  async getPost(postId: string) {
    const post = await this.postModel
      .findById(postId)
      .populate('author', 'firstName lastName avatar')
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'firstName lastName avatar' },
      });
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async deletePost(postId: string, userId: string) {
    const post = await this.postModel.findById(postId);
    if (!post) throw new NotFoundException('Post not found');
    if (post.author.toString() !== userId) throw new ForbiddenException();
    await post.deleteOne();
    return { message: 'Post deleted' };
  }

  async reactToPost(postId: string, userId: string, reaction: string) {
    const userObjId = new Types.ObjectId(userId);
    const post = await this.postModel.findById(postId);
    if (!post) throw new NotFoundException('Post not found');

    const existingIndex = post.reactions.findIndex(
      (r) => r.user.toString() === userId,
    );

    if (existingIndex >= 0) {
      if (post.reactions[existingIndex].reaction === reaction) {
        post.reactions.splice(existingIndex, 1);
      } else {
        post.reactions[existingIndex].reaction = reaction;
      }
    } else {
      post.reactions.push({ user: userObjId, reaction });
    }

    await post.save();
    return post;
  }

  async sharePost(postId: string, userId: string, content: string) {
    const originalPost = await this.postModel.findById(postId);
    if (!originalPost) throw new NotFoundException('Post not found');

    const sharedPost = await this.postModel.create({
      author: new Types.ObjectId(userId),
      content,
      sharedPostId: postId,
      type: 'share',
    });

    await this.postModel.findByIdAndUpdate(postId, {
      $addToSet: { shares: new Types.ObjectId(userId) },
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
}
