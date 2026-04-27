import mongoose, { Document, Schema } from 'mongoose';

export interface IFAQ extends Document {
  _id: mongoose.Types.ObjectId;
  question: string;
  answer: string;
  category: string;
  keywords: string[];
  isActive: boolean;
  viewCount: number;
  helpfulCount: number;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const faqSchema = new Schema<IFAQ>(
  {
    question: {
      type: String,
      required: [true, 'Question is required'],
      trim: true,
      maxlength: 500,
    },
    answer: {
      type: String,
      required: [true, 'Answer is required'],
      maxlength: 5000,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    keywords: [{ type: String, lowercase: true, trim: true }],
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    viewCount: { type: Number, default: 0 },
    helpfulCount: { type: Number, default: 0 },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

// Text index for search
faqSchema.index({ question: 'text', answer: 'text', keywords: 'text' });

export const FAQ = mongoose.model<IFAQ>('FAQ', faqSchema);
