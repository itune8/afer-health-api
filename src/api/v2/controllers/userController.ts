import { Request, Response } from 'express';
import User, { IUser } from '../../../models/User';

/**
 * Get all users with pagination and filtering
 * @route GET /api/v2/users
 * @access Private/Admin
 */
export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    // Pagination parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const startIndex = (page - 1) * limit;
    
    // Filtering
    const filter: Record<string, any> = {};
    if (req.query.name) {
      filter.name = { $regex: req.query.name, $options: 'i' };
    }
    if (req.query.email) {
      filter.email = { $regex: req.query.email, $options: 'i' };
    }
    if (req.query.role) {
      filter.role = req.query.role;
    }
    
    // Execute query with pagination
    const users = await User.find(filter)
      .limit(limit)
      .skip(startIndex)
      .sort({ createdAt: -1 });
    
    // Get total count for pagination metadata
    const total = await User.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

/**
 * Get single user with additional data
 * @route GET /api/v2/users/:id
 * @access Private/Admin
 */
export const getUser = async (req: Request, res: Response): Promise<void> => {
  try {
    // Get user with populated tokens data
    const user = await User.findById(req.params.id)
      .select('-password');
      
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'User not found'
      });
      return;
    }

    // Enhanced response with additional metadata
    res.status(200).json({
      success: true,
      data: {
        ...user.toJSON(),
        isAdmin: user.role === 'admin',
        apiVersion: 'v2'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

/**
 * Create new user with enhanced validation
 * @route POST /api/v2/users
 * @access Private/Admin
 */
export const createUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password, role } = req.body;
    
    // Enhanced validation
    if (!name || !email || !password) {
      res.status(400).json({
        success: false,
        error: 'Please provide all required fields: name, email, password'
      });
      return;
    }
    
    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({
        success: false,
        error: 'Email already in use'
      });
      return;
    }
    
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user'
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
};

/**
 * Find users by advanced search criteria with pagination
 * @route GET /api/v2/users/find
 * @access Private/Admin
 */
export const findUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    // Pagination parameters
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const startIndex = (page - 1) * limit;
    
    // Build filter with advanced options
    const filter: Record<string, any> = {};
    
    // Name search (case insensitive)
    if (req.query.name) {
      filter.name = { $regex: req.query.name, $options: 'i' };
    }
    
    // Email search (case insensitive)
    if (req.query.email) {
      filter.email = { $regex: req.query.email, $options: 'i' };
    }
    
    // Role filter (exact match)
    if (req.query.role) {
      filter.role = req.query.role;
    }
    
    // Date range filters
    if (req.query.createdAfter) {
      filter.createdAt = { ...filter.createdAt, $gte: new Date(req.query.createdAfter as string) };
    }
    
    if (req.query.createdBefore) {
      filter.createdAt = { ...filter.createdAt, $lte: new Date(req.query.createdBefore as string) };
    }
    
    // Sorting
    const sortField = (req.query.sortBy as string) || 'createdAt';
    const sortOrder = req.query.sortDesc === 'true' ? -1 : 1;
    const sortOptions: { [key: string]: 1 | -1 } = {};
    sortOptions[sortField] = sortOrder as 1 | -1;
    
    // Execute query with pagination and sorting
    const users = await User.find(filter)
      .select('-password')
      .limit(limit)
      .skip(startIndex)
      .sort(sortOptions);
    
    // Get total count for pagination metadata
    const total = await User.countDocuments(filter);
    
    res.status(200).json({
      success: true,
      count: users.length,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      },
      data: users,
      query: {
        filters: Object.keys(filter).length > 0 ? filter : 'none',
        sort: sortOptions
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Server Error'
    });
  }
}; 