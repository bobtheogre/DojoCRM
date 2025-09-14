import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

// Import routes
import healthRoutes from './routes/health';
import authRoutes from './routes/auth-test';  // Using test version
// import stackAuthRoutes from './routes/stackAuth';  // Removed - using Supabase now
import knowledgeBaseRoutes from './routes/knowledgeBase';
import filesRoutes from './routes/files';
import leadsRoutes from './routes/leadsRouter';
import programsRoutes from './routes/programsRouter';
import classesRoutes from './routes/classesRouter';
import campaignsRoutes from './routes/campaigns';
import guardiansRoutes from './routes/guardiansRouter';
import studentPortalRoutes from './routes/studentPortal';
// import studentsRoutes from './routes/students'; // Temporarily disabled due to DB connection issue
// import studentsRoutes from './routes/studentsSupabase'; // RLS policies blocking inserts
import studentsRoutes from './routes/studentsLocal'; // Using local storage for demo

// Import middleware
// import { errorHandler } from './middleware/errorHandler';
import { authMiddleware } from './middleware/auth';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL 
    : 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.status(200).json({ 
    message: 'DojoCRM API Server',
    version: '1.0.0',
    status: 'Running',
    timestamp: new Date().toISOString(),
    endpoints: {
      health: '/health',
      healthDiagnostics: '/api/health',
      auth: '/api/auth',
      leads: '/api/leads',
      programs: '/api/programs',
      classes: '/api/classes',
      campaigns: '/api/campaigns',
      guardians: '/api/guardians',
      knowledgeBase: '/api/knowledge-base',
      files: '/api/files'
    }
  });
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
// app.use('/api/stack-auth', stackAuthRoutes);  // Removed - using Supabase now
app.use('/api/leads', leadsRoutes);
app.use('/api/programs', programsRoutes);
app.use('/api/classes', classesRoutes);
app.use('/api/campaigns', campaignsRoutes);
app.use('/api/guardians', guardiansRoutes);
app.use('/api/portal', studentPortalRoutes);
app.use('/api/knowledge-base', knowledgeBaseRoutes);
app.use('/api/files', filesRoutes);
app.use('/api/students', studentsRoutes);

// Protected routes (require authentication)
app.use('/api/admin', authMiddleware);

// Error handling middleware (should be last)
// app.use(errorHandler);

// Handle 404 routes
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 DojoCRM Backend Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
});

export default app;
