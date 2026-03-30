import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type StoryDocument = Story & Document;

@Schema({ timestamps: true })
export class Story {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  author: Types.ObjectId;

  @Prop({ default: '' })
  content: string;

  @Prop({ default: '' })
  mediaUrl: string;

  @Prop({ default: 'image' })
  mediaType: string;

  @Prop({ default: '#1877F2' })
  backgroundColor: string;

  @Prop({ default: '' })
  textContent: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  viewers: Types.ObjectId[];

  @Prop({ default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) })
  expiresAt: Date;
}

export const StorySchema = SchemaFactory.createForClass(Story);
