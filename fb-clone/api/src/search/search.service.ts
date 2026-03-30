import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../users/user.schema';
import { Post, PostDocument } from '../posts/post.schema';
import { Group, GroupDocument } from '../groups/group.schema';

@Injectable()
export class SearchService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
    @InjectModel(Group.name) private groupModel: Model<GroupDocument>,
  ) {}

  async search(query: string, type?: string) {
    const results: any = {};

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
}
