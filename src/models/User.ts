import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config';

export enum LoginType {
  EMAIL = 'email',
  GOOGLE = 'google',
  APPLE = 'apple'
}

export enum DeviceType {
  IOS = 'ios',
  ANDROID = 'android',
  WEB = 'web'
}

export interface FCMToken {
  token: string;
  deviceType: DeviceType;
  createdAt: Date;
}

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: string;
  loginType: LoginType;
  googleId?: string;
  appleId?: string;
  fcmTokens: FCMToken[];
  createdAt: Date;
  updatedAt: Date;
  
  // Onboarding fields
  onboardingCompleted?: boolean;
  agreementSigned?: boolean;
  profileCompleted?: boolean;
  
  // Personal information
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  
  // Professional information
  degree?: string;
  certifications?: string[];
  experience?: string;
  specialties?: string[];
  
  // Preferences
  shiftPreferences?: string[];
  payRateExpectation?: number;
  willingToTravel?: boolean;
  
  // Status fields
  verificationStatus?: string;
  backgroundCheckStatus?: string;
  
  // Agreement and signature
  agreementSignature?: string;
  agreementSignedAt?: Date;
  agreementType?: string;
  
  // Documents
  documentsCompleted?: boolean;
  
  comparePassword(candidatePassword: string): Promise<boolean>;
  generateAccessToken(): string;
  generateRefreshToken(): string;
  addFCMToken(token: string, deviceType: DeviceType): void;
  removeFCMToken(token: string): void;
}

const FCMTokenSchema = new Schema({
  token: {
    type: String,
    required: true,
    trim: true,
  },
  deviceType: {
    type: String,
    enum: Object.values(DeviceType),
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const UserSchema: Schema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
      maxlength: [50, 'Name cannot be more than 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email',
      ],
    },
    password: {
      type: String,
      required: function(this: any): boolean {
        return this.loginType === LoginType.EMAIL;
      },
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    loginType: {
      type: String,
      enum: Object.values(LoginType),
      default: LoginType.EMAIL,
    },
    googleId: {
      type: String,
      sparse: true,
      unique: true,
    },
    appleId: {
      type: String,
      sparse: true,
      unique: true,
    },
    fcmTokens: [FCMTokenSchema],
    
    // Onboarding fields
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    agreementSigned: {
      type: Boolean,
      default: false,
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    
    // Personal information
    phone: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    zipCode: {
      type: String,
      trim: true,
    },
    emergencyContact: {
      name: {
        type: String,
        trim: true,
      },
      phone: {
        type: String,
        trim: true,
      },
      relationship: {
        type: String,
        trim: true,
      },
    },
    
    // Professional information
    degree: {
      type: String,
      trim: true,
    },
    certifications: [{
      type: String,
      trim: true,
    }],
    experience: {
      type: String,
      trim: true,
    },
    specialties: [{
      type: String,
      trim: true,
    }],
    
    // Preferences
    shiftPreferences: [{
      type: String,
      trim: true,
    }],
    payRateExpectation: {
      type: Number,
      min: 0,
    },
    willingToTravel: {
      type: Boolean,
      default: false,
    },
    
    // Status fields
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    backgroundCheckStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    
    // Agreement and signature
    agreementSignature: {
      type: String,
      select: false,
    },
    agreementSignedAt: {
      type: Date,
    },
    agreementType: {
      type: String,
      trim: true,
    },
    
    // Documents
    documentsCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Encrypt password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password') || this.loginType !== LoginType.EMAIL) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password as string, salt);
  next();
});

// Compare entered password with hashed password
UserSchema.methods.comparePassword = async function(candidatePassword: string): Promise<boolean> {
  // Skip password check for social logins
  if (this.loginType !== LoginType.EMAIL) {
    return false;
  }
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate access token (short-lived)
UserSchema.methods.generateAccessToken = function(): string {
  // Using 'as any' to work around TypeScript errors with jwt.sign
  return jwt.sign(
    { id: this._id, role: this.role },
    config.jwt.secret as jwt.Secret,
    { expiresIn: config.jwt.accessTokenExpiry } as jwt.SignOptions
  );
};

// Generate refresh token (long-lived)
UserSchema.methods.generateRefreshToken = function(): string {
  // Using 'as any' to work around TypeScript errors with jwt.sign
  return jwt.sign(
    { id: this._id },
    config.jwt.refreshSecret as jwt.Secret,
    { expiresIn: config.jwt.refreshTokenExpiry } as jwt.SignOptions
  );
};

// Add FCM token to user
UserSchema.methods.addFCMToken = function(token: string, deviceType: DeviceType): void {
  // Check if token already exists
  const tokenExists = this.fcmTokens.find((t: FCMToken) => t.token === token);
  
  if (!tokenExists) {
    this.fcmTokens.push({ token, deviceType, createdAt: new Date() });
  }
};

// Remove FCM token from user
UserSchema.methods.removeFCMToken = function(token: string): void {
  this.fcmTokens = this.fcmTokens.filter((t: FCMToken) => t.token !== token);
};

export default mongoose.model<IUser>('User', UserSchema); 