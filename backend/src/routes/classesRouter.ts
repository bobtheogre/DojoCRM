import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  getClasses,
  createClass,
  updateClass,
  deleteClass,
  getClassAttendance,
  recordAttendance
} from './classes';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Class routes - simplified since organizationId comes from auth middleware
router.get('/', getClasses);
router.post('/', createClass);
router.put('/:classId', updateClass);
router.delete('/:classId', deleteClass);

// Attendance routes
router.get('/:classId/attendance', getClassAttendance);
router.post('/:classId/attendance', recordAttendance);

// Routes with organization parameter for backward compatibility
router.get('/organizations/:organizationId/classes', getClasses);
router.post('/organizations/:organizationId/classes', createClass);
router.put('/organizations/:organizationId/classes/:classId', updateClass);
router.delete('/organizations/:organizationId/classes/:classId', deleteClass);

// Attendance routes with organization parameter
router.get('/organizations/:organizationId/classes/:classId/attendance', getClassAttendance);
router.post('/organizations/:organizationId/classes/:classId/attendance', recordAttendance);

// Simple test endpoint
router.get('/test', (req, res) => {
  res.json({ message: 'Classes routes working' });
});

export default router;