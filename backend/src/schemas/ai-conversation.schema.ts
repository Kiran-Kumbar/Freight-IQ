import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document, Types } from 'mongoose';
import { User } from './user.schema';

@Schema({ _id: false })
export class AiMessage {
  @Prop({ required: true, enum: ['user', 'model'] })
  role: string;

  @Prop({ required: true })
  text: string;

  @Prop({ type: String, default: null })
  toolUsed?: string | null;

  @Prop({ type: mongoose.Schema.Types.Mixed, default: null })
  data?: any | null;

  @Prop({ default: Date.now })
  timestamp: Date;
}
const AiMessageSchema = SchemaFactory.createForClass(AiMessage);

@Schema({ timestamps: true })
export class AiConversation extends Document {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, unique: true })
  user: Types.ObjectId | User;

  @Prop({ type: [AiMessageSchema], default: [] })
  messages: AiMessage[];
}

export const AiConversationSchema = SchemaFactory.createForClass(AiConversation);
