import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

// Note: This should only be used in development or with proper security measures
// In production, all database operations should go through the backend API
const getDatabaseUrl = (): string => {
  // Check for environment variable (for Vite, use VITE_ prefix)
  const dbUrl = import.meta.env.VITE_DATABASE_URL;
  
  if (!dbUrl) {
    throw new Error('VITE_DATABASE_URL environment variable is required for direct database access');
  }
  
  return dbUrl;
};

// Create the Neon database connection
const sql = neon(getDatabaseUrl());

// Create Drizzle instance with schema
export const db = drizzle(sql, { schema });

// Export connection for raw SQL queries if needed
export { sql };

// Warning: Direct database access from frontend should be used carefully
console.warn('⚠️  Direct database access from frontend. Ensure proper security measures.');
