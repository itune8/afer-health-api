import express from 'express';
import userRoutes from '../../../routes/userRoutes';
import authRoutes from '../../../routes/authRoutes';
import healthRoutes from '../../../routes/healthRoutes';

const router = express.Router();

// Mount v1 routes
router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use('/health', healthRoutes);

// API v1 status endpoint
router.get('/status', (req, res) => {
  res.json({
    success: true,
    version: 'v1',
    message: 'API v1 is running',
    features: [
      'Basic user management',
      'Authentication with JWT',
      'Role-based authorization',
      'Health check endpoints'
    ]
  });
});

export default router; 