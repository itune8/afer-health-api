import mongoose, { Document, Schema } from 'mongoose';

export interface IToken extends Document {
  userId: mongoose.Schema.Types.ObjectId;
  token: string;
  refreshToken: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TokenSchema: Schema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    token: {
      type: String,
      required: true,
    },
    refreshToken: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index to allow finding by refresh token
TokenSchema.index({ refreshToken: 1 });
// Index to allow finding and cleaning up expired tokens
TokenSchema.index({ expiresAt: 1 });
// Index for faster lookups by user ID
TokenSchema.index({ userId: 1 });

export default mongoose.model<IToken>('Token', TokenSchema); 