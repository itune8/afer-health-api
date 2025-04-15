import express, { Request, Response } from 'express';
import v1Routes from './v1/routes';
import v2Routes from './v2/routes';

const router = express.Router();

// Mount version-specific routes
router.use('/v1', v1Routes);
router.use('/v2', v2Routes);

// API versions information endpoint
router.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Afer Health API',
    availableVersions: {    
      v1: {
        status: 'stable',
        url: '/api/v1'
      },
      v2: {
        status: 'beta',
        url: '/api/v2'
      }
    },
    currentVersion: 'v1',
    defaultVersion: 'v1'
  });
});

export default router; 