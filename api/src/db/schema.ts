import { neon } from '@neondatabase/serverless';

// Database connection
const sql = neon(process.env.DATABASE_URL!);

// Create all necessary tables for the Knowledge Base system
export async function createKnowledgeBaseTables() {
  try {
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

    // Users table (for basic auth until Neon Auth is available)
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        organization_id TEXT REFERENCES organizations(id) ON DELETE SET NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    // User sessions table
    await sql`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token TEXT UNIQUE NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    // Knowledge Base Pages
    await sql`
      CREATE TABLE IF NOT EXISTS knowledge_base_pages (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        slug TEXT NOT NULL,
        content TEXT NOT NULL,
        category TEXT,
        tags TEXT[] DEFAULT '{}',
        is_published BOOLEAN DEFAULT FALSE,
        meta_description TEXT,
        view_count INTEGER DEFAULT 0,
        created_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW(),
        UNIQUE(slug, organization_id)
      )
    `;

    // Knowledge Base Files
    await sql`
      CREATE TABLE IF NOT EXISTS knowledge_base_files (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
        file_name TEXT NOT NULL,
        file_path TEXT NOT NULL,
        public_id TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        mime_type TEXT NOT NULL,
        description TEXT,
        page_id TEXT REFERENCES knowledge_base_pages(id) ON DELETE SET NULL,
        uploaded_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `;

    // Create indexes for performance
    await sql`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_users_org ON users(organization_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_sessions_token ON user_sessions(token)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_sessions_expires ON user_sessions(expires_at)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_kb_pages_org_published ON knowledge_base_pages(organization_id, is_published)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_kb_pages_category ON knowledge_base_pages(category)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_kb_pages_slug ON knowledge_base_pages(slug)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_kb_files_page ON knowledge_base_files(page_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_kb_files_org ON knowledge_base_files(organization_id)`;

    console.log('Knowledge Base tables created successfully');
    return true;
  } catch (error) {
    console.error('Error creating tables:', error);
    return false;
  }
}

// Helper function to create a default organization
export async function createDefaultOrganization() {
  try {
    const [existing] = await sql`
      SELECT id FROM organizations WHERE slug = 'default'
    `;

    if (!existing) {
      await sql`
        INSERT INTO organizations (id, name, slug, description)
        VALUES ('default-org', 'Default Organization', 'default', 'Default organization for testing')
      `;
      console.log('Default organization created');
    }

    return 'default-org';
  } catch (error) {
    console.error('Failed to create default organization:', error);
    throw error;
  }
}
