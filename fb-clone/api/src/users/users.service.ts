import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findById(id: string) {
    const user = await this.userModel.findById(id).select('-passwordHash');
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByIdPopulated(id: string) {
    return this.userModel
      .findById(id)
      .select('-passwordHash')
      .populate('friends', 'firstName lastName avatar')
      .populate('following', 'firstName lastName avatar')
      .populate('followers', 'firstName lastName avatar');
  }

  async updateProfile(userId: string, updateData: Partial<User>) {
    return this.userModel
      .findByIdAndUpdate(userId, updateData, { new: true })
      .select('-passwordHash');
  }

  async searchUsers(query: string, currentUserId: string) {
    return this.userModel
      .find({
        _id: { $ne: currentUserId },
        $or: [
          { firstName: { $regex: query, $options: 'i' } },
          { lastName: { $regex: query, $options: 'i' } },
          { email: { $regex: query, $options: 'i' } },
        ],
      })
      .select('-passwordHash')
      .limit(20);
  }

  async sendFriendRequest(fromId: string, toId: string) {
    const fromUser = await this.userModel.findById(fromId);
    const toUser = await this.userModel.findById(toId);
    if (!fromUser || !toUser) throw new NotFoundException('User not found');

    const toObjId = new Types.ObjectId(toId);
    const fromObjId = new Types.ObjectId(fromId);

    if (!fromUser.friendRequestsSent.some((id) => id.equals(toObjId))) {
      await this.userModel.findByIdAndUpdate(fromId, {
        $addToSet: { friendRequestsSent: toObjId },
      });
    }
    if (!toUser.friendRequestsReceived.some((id) => id.equals(fromObjId))) {
      await this.userModel.findByIdAndUpdate(toId, {
        $addToSet: { friendRequestsReceived: fromObjId },
      });
    }

    return { message: 'Friend request sent' };
  }

  async acceptFriendRequest(userId: string, fromId: string) {
    const userObjId = new Types.ObjectId(userId);
    const fromObjId = new Types.ObjectId(fromId);

    await this.userModel.findByIdAndUpdate(userId, {
      $addToSet: { friends: fromObjId },
      $pull: { friendRequestsReceived: fromObjId },
    });
    await this.userModel.findByIdAndUpdate(fromId, {
      $addToSet: { friends: userObjId },
      $pull: { friendRequestsSent: userObjId },
    });

    return { message: 'Friend request accepted' };
  }

  async declineFriendRequest(userId: string, fromId: string) {
    const fromObjId = new Types.ObjectId(fromId);
    const userObjId = new Types.ObjectId(userId);

    await this.userModel.findByIdAndUpdate(userId, {
      $pull: { friendRequestsReceived: fromObjId },
    });
    await this.userModel.findByIdAndUpdate(fromId, {
      $pull: { friendRequestsSent: userObjId },
    });

    return { message: 'Friend request declined' };
  }

  async unfriend(userId: string, friendId: string) {
    const friendObjId = new Types.ObjectId(friendId);
    const userObjId = new Types.ObjectId(userId);

    await this.userModel.findByIdAndUpdate(userId, {
      $pull: { friends: friendObjId },
    });
    await this.userModel.findByIdAndUpdate(friendId, {
      $pull: { friends: userObjId },
    });

    return { message: 'Unfriended' };
  }

  async followUser(userId: string, targetId: string) {
    const targetObjId = new Types.ObjectId(targetId);
    const userObjId = new Types.ObjectId(userId);

    await this.userModel.findByIdAndUpdate(userId, {
      $addToSet: { following: targetObjId },
    });
    await this.userModel.findByIdAndUpdate(targetId, {
      $addToSet: { followers: userObjId },
    });

    return { message: 'Following' };
  }

  async unfollowUser(userId: string, targetId: string) {
    const targetObjId = new Types.ObjectId(targetId);
    const userObjId = new Types.ObjectId(userId);

    await this.userModel.findByIdAndUpdate(userId, {
      $pull: { following: targetObjId },
    });
    await this.userModel.findByIdAndUpdate(targetId, {
      $pull: { followers: userObjId },
    });

    return { message: 'Unfollowed' };
  }

  async getFriendSuggestions(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const excludeIds = [
      new Types.ObjectId(userId),
      ...user.friends,
      ...user.friendRequestsSent,
      ...user.friendRequestsReceived,
    ];

    return this.userModel
      .find({ _id: { $nin: excludeIds } })
      .select('-passwordHash')
      .limit(10);
  }

  async getFriendRequests(userId: string) {
    return this.userModel
      .findById(userId)
      .populate('friendRequestsReceived', 'firstName lastName avatar');
  }
}
