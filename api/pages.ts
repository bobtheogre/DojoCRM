import { VercelRequest, VercelResponse } from '@vercel/node';
import { neon } from '@neondatabase/serverless';

// Database connection
const sql = neon(process.env.DATABASE_URL!);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { method } = req;
    
    switch (method) {
      case 'GET':
        return await getPages(req, res);
      case 'POST':
        return await createPage(req, res);
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({ error: `Method ${method} not allowed` });
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function getPages(req: VercelRequest, res: VercelResponse) {
  const { 
    published, 
    category, 
    slug, 
    search, 
    organization_id,
    limit = '20', 
    offset = '0' 
  } = req.query;

  if (!organization_id) {
    return res.status(400).json({ error: 'organization_id is required' });
  }

  try {
    // For simplicity, let's use basic queries without complex dynamic building
    let pages;
    
    if (search) {
      // Search query
      pages = await sql`
        SELECT 
          id, title, slug, content, is_published, created_by,
          organization_id, created_at, updated_at, tags, category,
          meta_description, view_count
        FROM knowledge_base_pages 
        WHERE organization_id = ${organization_id}
          AND (title ILIKE ${`%${search}%`} OR category ILIKE ${`%${search}%`} OR meta_description ILIKE ${`%${search}%`})
        ORDER BY created_at DESC 
        LIMIT ${parseInt(limit as string)} 
        OFFSET ${parseInt(offset as string)}
      `;
    } else if (category) {
      // Category filter
      if (published !== undefined) {
        pages = await sql`
          SELECT 
            id, title, slug, content, is_published, created_by,
            organization_id, created_at, updated_at, tags, category,
            meta_description, view_count
          FROM knowledge_base_pages 
          WHERE organization_id = ${organization_id}
            AND category = ${category}
            AND is_published = ${published === 'true'}
          ORDER BY created_at DESC 
          LIMIT ${parseInt(limit as string)} 
          OFFSET ${parseInt(offset as string)}
        `;
      } else {
        pages = await sql`
          SELECT 
            id, title, slug, content, is_published, created_by,
            organization_id, created_at, updated_at, tags, category,
            meta_description, view_count
          FROM knowledge_base_pages 
          WHERE organization_id = ${organization_id}
            AND category = ${category}
          ORDER BY created_at DESC 
          LIMIT ${parseInt(limit as string)} 
          OFFSET ${parseInt(offset as string)}
        `;
      }
    } else {
      // Basic query
      if (published !== undefined) {
        pages = await sql`
          SELECT 
            id, title, slug, content, is_published, created_by,
            organization_id, created_at, updated_at, tags, category,
            meta_description, view_count
          FROM knowledge_base_pages 
          WHERE organization_id = ${organization_id}
            AND is_published = ${published === 'true'}
          ORDER BY created_at DESC 
          LIMIT ${parseInt(limit as string)} 
          OFFSET ${parseInt(offset as string)}
        `;
      } else {
        pages = await sql`
          SELECT 
            id, title, slug, content, is_published, created_by,
            organization_id, created_at, updated_at, tags, category,
            meta_description, view_count
          FROM knowledge_base_pages 
          WHERE organization_id = ${organization_id}
          ORDER BY created_at DESC 
          LIMIT ${parseInt(limit as string)} 
          OFFSET ${parseInt(offset as string)}
        `;
      }
    }

    return res.status(200).json({ data: pages });
  } catch (error) {
    console.error('Get pages error:', error);
    return res.status(500).json({ error: 'Failed to fetch pages' });
  }
}

async function createPage(req: VercelRequest, res: VercelResponse) {
  const { 
    title, 
    content, 
    category, 
    tags, 
    isPublished, 
    metaDescription,
    createdBy,
    organizationId 
  } = req.body;

  if (!title || !content || !createdBy || !organizationId) {
    return res.status(400).json({ 
      error: 'title, content, createdBy, and organizationId are required' 
    });
  }

  try {
    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();

    // Check if slug already exists in this organization
    const existing = await sql`
      SELECT id FROM knowledge_base_pages 
      WHERE slug = ${slug} AND organization_id = ${organizationId}
    `;

    if (existing.length > 0) {
      return res.status(400).json({ error: 'A page with this title already exists' });
    }

    const [newPage] = await sql`
      INSERT INTO knowledge_base_pages (
        title, slug, content, category, tags, is_published, 
        meta_description, created_by, organization_id
      ) VALUES (
        ${title}, ${slug}, ${content}, ${category || null}, 
        ${tags || []}, ${isPublished || false}, ${metaDescription || null},
        ${createdBy}, ${organizationId}
      )
      RETURNING *
    `;

    return res.status(201).json({ data: newPage });
  } catch (error) {
    console.error('Create page error:', error);
    return res.status(500).json({ error: 'Failed to create page' });
  }
}
