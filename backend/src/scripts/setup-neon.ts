#!/usr/bin/env tsx
/**
 * Database Setup Script for NEON
 * This script will create the necessary tables in your NEON database
 */

import { sql } from '../db/connection';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

async function setupDatabase() {
  console.log('🚀 Setting up NEON database...');

  try {
    // Check if we can connect to the database
    const result = await sql`SELECT version()`;
    console.log('✅ Database connection successful!');
    console.log('📋 PostgreSQL version:', result[0].version);

    // Find the latest migration file
    const migrationsDir = path.join(__dirname, '../db/migrations');
    const migrationFiles = fs.readdirSync(migrationsDir).filter(file => file.endsWith('.sql'));
    
    if (migrationFiles.length === 0) {
      console.log('❌ No migration files found. Please run: npm run db:generate');
      return;
    }

    // Use the latest migration file
    const latestMigration = migrationFiles.sort().pop()!;
    const migrationPath = path.join(migrationsDir, latestMigration);
    const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

    console.log(`📄 Applying migration: ${latestMigration}`);

    // Split SQL into individual statements and execute them
    const statements = migrationSQL
      .split(';')
      .map(statement => statement.trim())
      .filter(statement => statement.length > 0);

    for (const statement of statements) {
      await sql([statement] as any);
    }

    console.log('✅ Database schema created successfully!');

    // Test the setup by creating a sample organization
    const [testOrg] = await sql`
      INSERT INTO organizations (name, slug, description)
      VALUES ('Test Dojo', 'test-dojo', 'A test martial arts school')
      ON CONFLICT (slug) DO UPDATE SET 
        name = EXCLUDED.name,
        description = EXCLUDED.description
      RETURNING id, name
    `;

    console.log('✅ Test organization created:', testOrg);

    console.log('\n🎉 Database setup complete!');
    console.log('\n📝 Next steps:');
    console.log('1. Update your .env file with your actual NEON database URL');
    console.log('2. Start the backend server: npm run dev');
    console.log('3. Test registration via the frontend or API');

  } catch (error) {
    console.error('❌ Database setup failed:', error);
    
    if (error instanceof Error && error.message.includes('connect')) {
      console.log('\n🔧 Connection troubleshooting:');
      console.log('1. Verify your DATABASE_URL in the .env file');
      console.log('2. Ensure your NEON database is running');
      console.log('3. Check if your IP is whitelisted in NEON console');
    }
    
    process.exit(1);
  }
}

// Run the setup
setupDatabase();
