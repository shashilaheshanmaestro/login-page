import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type GroupDocument = Group & Document;

@Schema({ timestamps: true })
export class Group {
  @Prop({ required: true })
  name: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ default: 'https://picsum.photos/seed/group/400/200' })
  coverPhoto: string;

  @Prop({ default: 'https://i.pravatar.cc/150?img=10' })
  avatar: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  admin: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  members: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  pendingMembers: Types.ObjectId[];

  @Prop({ default: 'public' })
  privacy: string;

  @Prop({ default: '' })
  category: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Post' }], default: [] })
  posts: Types.ObjectId[];
}

export const GroupSchema = SchemaFactory.createForClass(Group);
