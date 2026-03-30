import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type MarketplaceListingDocument = MarketplaceListing & Document;

@Schema({ timestamps: true })
export class MarketplaceListing {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  seller: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ default: '' })
  description: string;

  @Prop({ required: true })
  price: number;

  @Prop({ default: 'USD' })
  currency: string;

  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ default: '' })
  category: string;

  @Prop({ default: '' })
  condition: string;

  @Prop({ default: '' })
  location: string;

  @Prop({ default: 'active' })
  status: string;
}

export const MarketplaceListingSchema = SchemaFactory.createForClass(MarketplaceListing);
