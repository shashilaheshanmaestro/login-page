import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PostDocument = Post & Document;

@Schema({ timestamps: true })
export class Post {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  author: Types.ObjectId;

  @Prop({ default: '' })
  content: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ default: '' })
  videoUrl: string;

  @Prop({ default: 'public' })
  privacy: string;

  @Prop({
    type: [{ user: { type: Types.ObjectId, ref: 'User' }, reaction: String }],
    default: [],
  })
  reactions: { user: Types.ObjectId; reaction: string }[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Comment' }], default: [] })
  comments: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  shares: Types.ObjectId[];

  @Prop({ default: '' })
  sharedPostId: string;

  @Prop({ default: 'post' })
  type: string;

  @Prop({ default: '' })
  feeling: string;

  @Prop({ default: '' })
  checkIn: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  taggedUsers: Types.ObjectId[];
}

export const PostSchema = SchemaFactory.createForClass(Post);
