import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from './comment.schema';
import { Post, PostDocument } from '../posts/post.schema';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
  ) {}

  async addComment(postId: string, userId: string, content: string, parentCommentId?: string) {
    const comment = await this.commentModel.create({
      post: new Types.ObjectId(postId),
      author: new Types.ObjectId(userId),
      content,
      parentComment: parentCommentId ? new Types.ObjectId(parentCommentId) : null,
    });

    await this.postModel.findByIdAndUpdate(postId, {
      $addToSet: { comments: comment._id },
    });

    if (parentCommentId) {
      await this.commentModel.findByIdAndUpdate(parentCommentId, {
        $addToSet: { replies: comment._id },
      });
    }

    return comment.populate('author', 'firstName lastName avatar');
  }

  async getComments(postId: string) {
    return this.commentModel
      .find({ post: new Types.ObjectId(postId), parentComment: null })
      .sort({ createdAt: -1 })
      .populate('author', 'firstName lastName avatar')
      .populate({
        path: 'replies',
        populate: { path: 'author', select: 'firstName lastName avatar' },
      });
  }

  async deleteComment(commentId: string, userId: string) {
    const comment = await this.commentModel.findById(commentId);
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.author.toString() !== userId) throw new ForbiddenException();
    
    await this.postModel.findByIdAndUpdate(comment.post, {
      $pull: { comments: comment._id },
    });
    await comment.deleteOne();
    return { message: 'Comment deleted' };
  }

  async reactToComment(commentId: string, userId: string, reaction: string) {
    const userObjId = new Types.ObjectId(userId);
    const comment = await this.commentModel.findById(commentId);
    if (!comment) throw new NotFoundException('Comment not found');

    const existingIndex = comment.reactions.findIndex(
      (r) => r.user.toString() === userId,
    );

    if (existingIndex >= 0) {
      if (comment.reactions[existingIndex].reaction === reaction) {
        comment.reactions.splice(existingIndex, 1);
      } else {
        comment.reactions[existingIndex].reaction = reaction;
      }
    } else {
      comment.reactions.push({ user: userObjId, reaction });
    }

    await comment.save();
    return comment;
  }
}
