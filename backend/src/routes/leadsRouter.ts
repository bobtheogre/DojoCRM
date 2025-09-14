import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import {
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  getLeadStats
} from './leads';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// Lead routes - simplified since organizationId comes from auth middleware
router.get('/', getLeads);
router.post('/', createLead);
router.put('/:leadId', updateLead);
router.delete('/:leadId', deleteLead);
router.get('/stats', getLeadStats);

// Routes with organization parameter for backward compatibility
router.get('/organizations/:organizationId/leads', getLeads);
router.post('/organizations/:organizationId/leads', createLead);
router.put('/organizations/:organizationId/leads/:leadId', updateLead);
router.delete('/organizations/:organizationId/leads/:leadId', deleteLead);
router.get('/organizations/:organizationId/stats', getLeadStats);

// Simple test endpoint
router.get('/test', (req, res) => {
  res.json({ message: 'Leads routes working' });
});

export default router;