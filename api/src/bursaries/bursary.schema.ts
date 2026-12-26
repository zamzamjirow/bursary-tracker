import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema({ timestamps: true })
export class Bursary {
  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true })
  description!: string;

  @Prop({ required: true, min: 1 })
  amount!: number;

  @Prop({ required: true })
  deadline!: Date;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  providerId!: Types.ObjectId;
}

export const BursarySchema = SchemaFactory.createForClass(Bursary);
