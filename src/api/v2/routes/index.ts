import express from 'express';
import userRoutes from './userRoutes';
import authRoutes from '../../../routes/authRoutes'; // Reuse v1 auth routes
import healthRoutes from '../../../routes/healthRoutes'; // Reuse v1 health routes

const router = express.Router();

// Mount v2 routes
router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use('/health', healthRoutes);

// API v2 status endpoint
router.get('/status', (req, res) => {
  res.json({
    success: true,
    version: 'v2',
    message: 'API v2 is running',
    features: [
      'Enhanced user management',
      'Pagination and filtering',
      'Advanced response formats',
      'Health monitoring'
    ]
  });
});

export default router; 