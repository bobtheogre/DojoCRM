// Database setup script for Neon PostgreSQL
import dotenv from 'dotenv';
import { neon } from '@neondatabase/serverless';

// Load environment variables
dotenv.config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL!);

async function setupDatabase() {
  try {
    console.log('Setting up Knowledge Base database schema...');
    
    // Organizations table
    await sql`
      CREATE TABLE IF NOT EXISTS organizations (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        description TEXT,
        logo_url TEXT,
        website_url TEXT,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    console.log('✓ Organizations table created');

    // Users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        organization_id TEXT REFERENCES organizations(id),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    console.log('✓ Users table created');

    // Sessions table
    await sql`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        session_token TEXT UNIQUE NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    console.log('✓ Sessions table created');

    // Knowledge Base Pages table
    await sql`
      CREATE TABLE IF NOT EXISTS knowledge_base_pages (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        title TEXT NOT NULL,
        slug TEXT NOT NULL,
        content TEXT NOT NULL,
        category TEXT,
        tags TEXT[],
        is_published BOOLEAN DEFAULT false,
        meta_description TEXT,
        view_count INTEGER DEFAULT 0,
        created_by TEXT NOT NULL REFERENCES users(id),
        organization_id TEXT NOT NULL REFERENCES organizations(id),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(slug, organization_id)
      )
    `;
    console.log('✓ Knowledge Base Pages table created');

    // Knowledge Base Files table
    await sql`
      CREATE TABLE IF NOT EXISTS knowledge_base_files (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        filename TEXT NOT NULL,
        original_filename TEXT NOT NULL,
        file_type TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        cloudinary_url TEXT NOT NULL,
        cloudinary_public_id TEXT NOT NULL,
        page_id TEXT REFERENCES knowledge_base_pages(id) ON DELETE CASCADE,
        organization_id TEXT NOT NULL REFERENCES organizations(id),
        uploaded_by TEXT NOT NULL REFERENCES users(id),
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;
    console.log('✓ Knowledge Base Files table created');

    // Create indexes for better performance
    await sql`CREATE INDEX IF NOT EXISTS idx_pages_organization ON knowledge_base_pages(organization_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_pages_slug ON knowledge_base_pages(slug)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_pages_published ON knowledge_base_pages(is_published)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_files_page ON knowledge_base_files(page_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_sessions_token ON user_sessions(session_token)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_sessions_expires ON user_sessions(expires_at)`;
    console.log('✓ Database indexes created');

    console.log('\n🎉 Database setup completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Get Cloudinary credentials: https://cloudinary.com/');
    console.log('2. Update .env.local with your Cloudinary keys');
    console.log('3. Generate a secure PASSWORD_SALT');
    console.log('4. Deploy to Vercel: npx vercel --prod');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  setupDatabase();
}

export { setupDatabase };
