import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  getPrograms,
  createProgram,
  updateProgram,
  deleteProgram
} from './programs';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Program routes
router.get('/organizations/:organizationId/programs', getPrograms);
router.post('/organizations/:organizationId/programs', createProgram);
router.put('/organizations/:organizationId/programs/:programId', updateProgram);
router.delete('/organizations/:organizationId/programs/:programId', deleteProgram);

// Simple test endpoint
router.get('/test', (req, res) => {
  res.json({ message: 'Programs routes working' });
});

export default router;