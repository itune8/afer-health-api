import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User, { LoginType, DeviceType } from '../models/User';
import Token from '../models/Token';
import config from '../config';
import { OAuth2Client } from 'google-auth-library';
import * as AppleSignin from 'apple-signin-auth';

interface JwtPayload {
  id: string;
}

// Initialize Google OAuth client
const googleClient = new OAuth2Client(config.auth?.googleClientId);

/**
 * Login user
 * @route POST /api/auth/login
 * @access Public
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, fcmToken } = req.body;

    // Validate email & password inputs
    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: 'Please provide email and password',
      });
      return;
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
      return;
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      });
      return;
    }

    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Calculate expiry date for refresh token
    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + 7); // 7 days from now

    // Store tokens in database
    await Token.create({
      userId: user._id,
      token: accessToken,
      refreshToken: refreshToken,
      expiresAt: refreshExpiry,
    });

    res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        loginType: user.loginType,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Google Sign In
 * @route POST /api/auth/google
 * @access Public
 */
export const googleLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      res.status(400).json({
        success: false,
        error: 'Please provide an ID token',
      });
      return;
    }

    // Verify the Google ID token
    // Use the web client ID as the audience for verification
    const WEB_CLIENT_ID = '193630759984-ra3eh6mrmffutbl2eo6gi19bvmfoqt9p.apps.googleusercontent.com';
    
    let ticket;
    try {
      ticket = await googleClient.verifyIdToken({
        idToken,
        audience: WEB_CLIENT_ID, // Use the web client ID
      });
    } catch (verifyError) {
      console.error('Google token verification error:', verifyError);
      res.status(401).json({
        success: false,
        error: 'Failed to verify Google token',
      });
      return;
    }

    const payload = ticket.getPayload();
    
    if (!payload) {
      res.status(400).json({
        success: false,
        error: 'Invalid token payload',
      });
      return;
    }

    if (!payload.email || !payload.sub) {
      res.status(400).json({
        success: false,
        error: 'Token payload missing required fields',
      });
      return;
    }

    // Find or create user
    let user = await User.findOne({ email: payload.email });
    
    if (user) {
      // If user exists but no googleId, update it
      if (!user.googleId) {
        user.googleId = payload.sub;
        user.loginType = LoginType.GOOGLE;
        await user.save();
      }
    } else {
      // Create new user
      user = await User.create({
        googleId: payload.sub,
        name: payload.name || 'Google User',
        email: payload.email,
        loginType: LoginType.GOOGLE,
      });
    }

    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Calculate expiry date for refresh token
    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + 7); // 7 days from now

    // Store tokens in database
    await Token.create({
      userId: user._id,
      token: accessToken,
      refreshToken: refreshToken,
      expiresAt: refreshExpiry,
    });

    res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        loginType: user.loginType,
      },
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error with Google Authentication',
    });
  }
};

/**
 * Apple Sign In
 * @route POST /api/auth/apple
 * @access Public
 */
export const appleLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      res.status(400).json({
        success: false,
        error: 'Please provide an ID token',
      });
      return;
    }

    // Verify the Apple ID token
    const appleResponse = await AppleSignin.verifyIdToken(idToken, {
      audience: config.auth?.appleClientId,
    });

    if (!appleResponse || !appleResponse.email) {
      res.status(400).json({
        success: false,
        error: 'Invalid Apple token',
      });
      return;
    }

    // Find or create user
    let user = await User.findOne({ email: appleResponse.email });
    
    if (user) {
      // If user exists but no appleId, update it
      if (!user.appleId) {
        user.appleId = appleResponse.sub;
        user.loginType = LoginType.APPLE;
        await user.save();
      }
    } else {
      // Create new user
      user = await User.create({
        appleId: appleResponse.sub,
        name: req.body.name || 'Apple User', // Apple might not always provide name
        email: appleResponse.email,
        loginType: LoginType.APPLE,
      });
    }

    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Calculate expiry date for refresh token
    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + 7); // 7 days from now

    // Store tokens in database
    await Token.create({
      userId: user._id,
      token: accessToken,
      refreshToken: refreshToken,
      expiresAt: refreshExpiry,
    });

    res.status(200).json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        loginType: user.loginType,
      },
    });
  } catch (error) {
    console.error('Apple login error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error with Apple Authentication',
    });
  }
};

/**
 * Register user
 * @route POST /api/auth/register
 * @access Public
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    // Validate inputs
    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        error: 'Please provide name, email and password',
      });
      return;
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({
        success: false,
        error: 'User with that email already exists',
      });
      return;
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
    });

    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    // Calculate expiry date for refresh token
    const refreshExpiry = new Date();
    refreshExpiry.setDate(refreshExpiry.getDate() + 7); // 7 days from now

    // Store tokens in database
    await Token.create({
      userId: user._id,
      token: accessToken,
      refreshToken: refreshToken,
      expiresAt: refreshExpiry,
    });

    res.status(201).json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Refresh access token
 * @route POST /api/auth/refresh-token
 * @access Public
 */
export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({
        success: false,
        error: 'Refresh token is required',
      });
      return;
    }

    // Find the token in database
    const tokenDoc = await Token.findOne({ refreshToken });
    if (!tokenDoc) {
      res.status(401).json({
        success: false,
        error: 'Invalid refresh token',
      });
      return;
    }

    // Verify the refresh token
    try {
      const decoded = jwt.verify(
        refreshToken,
        config.jwt.refreshSecret as jwt.Secret
      ) as JwtPayload;

      // Get user
      const user = await User.findById(decoded.id);
      if (!user) {
        res.status(401).json({
          success: false,
          error: 'User not found',
        });
        return;
      }

      // Generate new tokens
      const newAccessToken = user.generateAccessToken();
      const newRefreshToken = user.generateRefreshToken();

      // Update token in database
      tokenDoc.token = newAccessToken;
      tokenDoc.refreshToken = newRefreshToken;
      await tokenDoc.save();

      res.status(200).json({
        success: true,
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        error: 'Invalid refresh token',
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Logout user
 * @route POST /api/auth/logout
 * @access Public
 */
export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    // Validate refreshToken
    if (!refreshToken) {
      res.status(400).json({
        success: false,
        error: 'Refresh token is required',
      });
      return;
    }

    // Find and delete token from database
    const deletedToken = await Token.findOneAndDelete({ refreshToken });
    
    // If no token was found, still consider it a successful logout
    // since the end result is the same (user is logged out)
    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
      tokenRemoved: !!deletedToken
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Get current logged in user
 * @route GET /api/auth/me
 * @access Private
 */
export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Register FCM token
 * @route POST /api/auth/fcm-token
 * @access Private
 */
export const registerFCMToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, deviceType } = req.body;

    if (!token || !deviceType) {
      res.status(400).json({
        success: false,
        error: 'Token and device type are required',
      });
      return;
    }

    // Validate device type
    if (!Object.values(DeviceType).includes(deviceType as DeviceType)) {
      res.status(400).json({
        success: false,
        error: 'Invalid device type',
      });
      return;
    }

    // Get user
    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    // Add token
    user.addFCMToken(token, deviceType as DeviceType);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'FCM token registered successfully',
    });
  } catch (error) {
    console.error('Register FCM token error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
};

/**
 * Remove FCM token
 * @route DELETE /api/auth/fcm-token
 * @access Private
 */
export const removeFCMToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token } = req.body;

    if (!token) {
      res.status(400).json({
        success: false,
        error: 'Token is required',
      });
      return;
    }

    // Get user
    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    // Remove token
    user.removeFCMToken(token);
    await user.save();

    res.status(200).json({
      success: true,
      message: 'FCM token removed successfully',
    });
  } catch (error) {
    console.error('Remove FCM token error:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
    });
  }
}; 