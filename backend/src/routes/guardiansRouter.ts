import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  getStudentGuardians,
  createGuardian,
  updateGuardian,
  deleteGuardian,
  bulkCreateGuardians
} from './guardians';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Guardian routes for a specific student
router.get('/students/:studentId/guardians', getStudentGuardians);
router.post('/students/:studentId/guardians', createGuardian);
router.post('/students/:studentId/guardians/bulk', bulkCreateGuardians);
router.put('/students/:studentId/guardians/:guardianId', updateGuardian);
router.delete('/students/:studentId/guardians/:guardianId', deleteGuardian);

export default router;