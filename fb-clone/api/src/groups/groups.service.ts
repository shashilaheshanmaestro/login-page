import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Group, GroupDocument } from './group.schema';
import { Post, PostDocument } from '../posts/post.schema';

@Injectable()
export class GroupsService {
  constructor(
    @InjectModel(Group.name) private groupModel: Model<GroupDocument>,
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
  ) {}

  async createGroup(userId: string, data: any) {
    const userObjId = new Types.ObjectId(userId);
    return this.groupModel.create({
      admin: userObjId,
      members: [userObjId],
      ...data,
    });
  }

  async getGroups(userId: string) {
    return this.groupModel
      .find({ members: new Types.ObjectId(userId) })
      .populate('admin', 'firstName lastName avatar');
  }

  async discoverGroups(query?: string) {
    const filter: any = { privacy: 'public' };
    if (query) {
      filter.name = { $regex: query, $options: 'i' };
    }
    return this.groupModel.find(filter).limit(20).populate('admin', 'firstName lastName avatar');
  }

  async getGroup(groupId: string) {
    return this.groupModel
      .findById(groupId)
      .populate('admin', 'firstName lastName avatar')
      .populate('members', 'firstName lastName avatar');
  }

  async joinGroup(groupId: string, userId: string) {
    const group = await this.groupModel.findById(groupId);
    if (!group) throw new NotFoundException('Group not found');

    const userObjId = new Types.ObjectId(userId);
    if (group.privacy === 'public') {
      await this.groupModel.findByIdAndUpdate(groupId, {
        $addToSet: { members: userObjId },
      });
    } else {
      await this.groupModel.findByIdAndUpdate(groupId, {
        $addToSet: { pendingMembers: userObjId },
      });
    }
    return { message: 'Joined group' };
  }

  async leaveGroup(groupId: string, userId: string) {
    await this.groupModel.findByIdAndUpdate(groupId, {
      $pull: { members: new Types.ObjectId(userId) },
    });
    return { message: 'Left group' };
  }

  async postToGroup(groupId: string, userId: string, content: string, images: string[]) {
    const group = await this.groupModel.findById(groupId);
    if (!group) throw new NotFoundException('Group not found');

    const isMember = group.members.some((m) => m.toString() === userId);
    if (!isMember) throw new ForbiddenException('Not a member');

    const post = await this.postModel.create({
      author: new Types.ObjectId(userId),
      content,
      images,
      privacy: 'friends',
    });

    await this.groupModel.findByIdAndUpdate(groupId, {
      $addToSet: { posts: post._id },
    });

    return post.populate('author', 'firstName lastName avatar');
  }

  async getGroupPosts(groupId: string) {
    const group = await this.groupModel.findById(groupId).populate({
      path: 'posts',
      populate: { path: 'author', select: 'firstName lastName avatar' },
      options: { sort: { createdAt: -1 }, limit: 20 },
    });
    if (!group) throw new NotFoundException('Group not found');
    return group.posts;
  }
}
