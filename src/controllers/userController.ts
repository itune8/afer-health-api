import { Request, Response } from 'express';
import User, { IUser } from '../models/User';

// @desc    Get all users with pagination
// @route   GET /api/users
// @access  Private/Admin
export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    // Pagination parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const startIndex = (page - 1) * limit;
    
    // Sorting parameters
    const sortBy = (req.query.sortBy as string) || 'createdAt';
    const sortOrder = (req.query.sortOrder as string) === 'asc' ? 1 : -1;
    
    // Build sort object
    const sortObject: Record<string, 1 | -1> = {};
    sortObject[sortBy] = sortOrder;
    
    // Execute query with pagination and sorting
    const usersPromise = User.find()
      .select('-password -__v') // Exclude sensitive fields
      .limit(limit)
      .skip(startIndex)
      .sort(sortObject)
      .lean(); // Use lean() for better performance
    
    // Get total count for pagination metadata
    const totalPromise = User.countDocuments();
    
    // Execute both queries in parallel for better performance
    const [users, total] = await Promise.all([usersPromise, totalPromise]);
    
    // Calculate pagination metadata
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;
    
    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        current: page,
        total: totalPages,
        limit,
        totalCount: total,
        hasNext: hasNextPage,
        hasPrev: hasPrevPage,
        nextPage: hasNextPage ? page + 1 : null,
        prevPage: hasPrevPage ? page - 1 : null,
      },
      data: users,
    });
  } catch (error) {
    console.error('Error in getUsers:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to retrieve users',
    });
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private/Admin
export const getUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    // Validate ObjectId format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      res.status(400).json({
        success: false,
        error: 'Invalid user ID format',
      });
      return;
    }
    
    const user = await User.findById(id)
      .select('-password -__v')
      .lean();

    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error('Error in getUser:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to retrieve user',
    });
  }
};

// @desc    Create new user
// @route   POST /api/users
// @access  Private/Admin
export const createUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role } = req.body;
    
    // Enhanced validation
    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        error: 'Please provide all required fields: name, email, password',
      });
      return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({
        success: false,
        error: 'Please provide a valid email address',
      });
      return;
    }
    
    // Validate password strength
    if (password.length < 6) {
      res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters long',
      });
      return;
    }
    
    // Check if email already exists
    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      res.status(400).json({
        success: false,
        error: 'Email already in use',
      });
      return;
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: role || 'user',
    });

    // Remove password from response
    const userResponse = user.toObject();
    delete (userResponse as any).password;
    delete (userResponse as any).__v;

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: userResponse,
    });
  } catch (error) {
    console.error('Error in createUser:', error);
    
    // Handle MongoDB duplicate key error
    if ((error as any).code === 11000) {
      res.status(400).json({
        success: false,
        error: 'Email address already exists',
      });
    } else if ((error as any).name === 'ValidationError') {
      const validationErrors = Object.values((error as any).errors).map((err: any) => err.message);
      res.status(400).json({
        success: false,
        error: 'Validation Error',
        details: validationErrors,
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Server Error',
        message: 'Failed to create user',
      });
    }
  }
};

// @desc    Find users by search criteria with pagination
// @route   GET /api/users/find
// @access  Private/Admin
export const findUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, role, page = '1', limit = '10' } = req.query;
    
    // Parse pagination parameters
    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const startIndex = (pageNum - 1) * limitNum;
    
    // Build filter object
    const filter: Record<string, any> = {};
    
    if (name) {
      filter.name = { $regex: name, $options: 'i' };
    }
    
    if (email) {
      filter.email = { $regex: email, $options: 'i' };
    }
    
    if (role) {
      // Validate role value
      if (!['user', 'admin'].includes(role as string)) {
        res.status(400).json({
          success: false,
          error: 'Invalid role. Must be either "user" or "admin"',
        });
        return;
      }
      filter.role = role;
    }
    
    // Execute search with pagination
    const usersPromise = User.find(filter)
      .select('-password -__v')
      .limit(limitNum)
      .skip(startIndex)
      .sort({ createdAt: -1 })
      .lean();
    
    const totalPromise = User.countDocuments(filter);
    
    const [users, total] = await Promise.all([usersPromise, totalPromise]);
    
    // Calculate pagination metadata
    const totalPages = Math.ceil(total / limitNum);
    
    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        current: pageNum,
        total: totalPages,
        limit: limitNum,
        totalCount: total,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1,
      },
      filter: filter,
      data: users,
    });
  } catch (error) {
    console.error('Error in findUsers:', error);
    res.status(500).json({
      success: false,
      error: 'Server Error',
      message: 'Failed to search users',
    });
  }
}; 