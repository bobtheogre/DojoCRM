import express from 'express';
import { supabase, db } from '../db/connection';
import { users } from '../db/schema';
import { sql } from 'drizzle-orm';

const router = express.Router();

// Health check endpoint
router.get('/', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'DojoCRM Backend API'
  });
});

// Test Supabase connection
router.get('/supabase', async (req, res) => {
  try {
    // Test Supabase client connection
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      return res.status(500).json({ 
        status: 'error', 
        service: 'supabase',
        error: error.message 
      });
    }
    
    res.json({ 
      status: 'OK', 
      service: 'supabase',
      connected: true,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error', 
      service: 'supabase',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Test database connection
router.get('/database', async (req, res) => {
  try {
    // Simple query to test database connection
    const result = await db.execute(sql`SELECT 1 as test`);
    
    res.json({ 
      status: 'OK', 
      service: 'database',
      connected: true,
      test: result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error', 
      service: 'database',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Test database schema access
router.get('/schema', async (req, res) => {
  try {
    // Try to query users table structure
    const result = await db.execute(sql`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      LIMIT 10
    `);
    
    res.json({ 
      status: 'OK', 
      service: 'schema',
      tables: {
        users: result
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'error', 
      service: 'schema',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;