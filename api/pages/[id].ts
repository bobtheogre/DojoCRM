import { VercelRequest, VercelResponse } from '@vercel/node';
import { neon } from '@neondatabase/serverless';

// Database connection
const sql = neon(process.env.DATABASE_URL!);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const { method } = req;
    
    switch (method) {
      case 'GET':
        return await getPage(req, res);
      case 'PUT':
        return await updatePage(req, res);
      case 'DELETE':
        return await deletePage(req, res);
      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${method} not allowed` });
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function getPage(req: VercelRequest, res: VercelResponse) {
  const { id } = req.query;
  const { organization_id } = req.query;

  if (!id || !organization_id) {
    return res.status(400).json({ error: 'id and organization_id are required' });
  }

  try {
    const [page] = await sql`
      SELECT * FROM knowledge_base_pages 
      WHERE id = ${id} AND organization_id = ${organization_id}
    `;

    if (!page) {
      return res.status(404).json({ error: 'Page not found' });
    }

    // Increment view count
    await sql`
      UPDATE knowledge_base_pages 
      SET view_count = view_count + 1, updated_at = NOW()
      WHERE id = ${id}
    `;

    // Get associated files
    const files = await sql`
      SELECT * FROM knowledge_base_files 
      WHERE page_id = ${id}
    `;

    return res.status(200).json({
      data: {
        ...page,
        view_count: page.view_count + 1,
        files
      }
    });
  } catch (error) {
    console.error('Get page error:', error);
    return res.status(500).json({ error: 'Failed to fetch page' });
  }
}

async function updatePage(req: VercelRequest, res: VercelResponse) {
  const { id } = req.query;
  const { 
    title, 
    content, 
    category, 
    tags, 
    isPublished, 
    metaDescription,
    organizationId 
  } = req.body;

  if (!id || !organizationId) {
    return res.status(400).json({ error: 'id and organizationId are required' });
  }

  try {
    // Check if page exists and user has access
    const [existingPage] = await sql`
      SELECT * FROM knowledge_base_pages 
      WHERE id = ${id} AND organization_id = ${organizationId}
    `;

    if (!existingPage) {
      return res.status(404).json({ error: 'Page not found' });
    }

    let updateData: any = { updated_at: new Date().toISOString() };

    if (title !== undefined) {
      updateData.title = title;
      // Generate new slug if title is being updated
      if (title !== existingPage.title) {
        const newSlug = title
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim();

        // Check if new slug already exists
        const [duplicateSlug] = await sql`
          SELECT id FROM knowledge_base_pages 
          WHERE slug = ${newSlug} AND organization_id = ${organizationId} AND id != ${id}
        `;

        if (duplicateSlug) {
          return res.status(400).json({ error: 'A page with this title already exists' });
        }

        updateData.slug = newSlug;
      }
    }

    if (content !== undefined) updateData.content = content;
    if (category !== undefined) updateData.category = category;
    if (tags !== undefined) updateData.tags = tags;
    if (isPublished !== undefined) updateData.is_published = isPublished;
    if (metaDescription !== undefined) updateData.meta_description = metaDescription;

    // Update the page using individual field updates
    const [updatedPage] = await sql`
      UPDATE knowledge_base_pages 
      SET 
        title = ${updateData.title || existingPage.title},
        slug = ${updateData.slug || existingPage.slug},
        content = ${updateData.content || existingPage.content},
        category = ${updateData.category || existingPage.category},
        tags = ${updateData.tags || existingPage.tags},
        is_published = ${updateData.is_published !== undefined ? updateData.is_published : existingPage.is_published},
        meta_description = ${updateData.meta_description || existingPage.meta_description},
        updated_at = ${updateData.updated_at}
      WHERE id = ${id}
      RETURNING *
    `;

    return res.status(200).json({ data: updatedPage });
  } catch (error) {
    console.error('Update page error:', error);
    return res.status(500).json({ error: 'Failed to update page' });
  }
}

async function deletePage(req: VercelRequest, res: VercelResponse) {
  const { id } = req.query;
  const { organization_id } = req.query;

  if (!id || !organization_id) {
    return res.status(400).json({ error: 'id and organization_id are required' });
  }

  try {
    // Check if page exists and user has access
    const [existingPage] = await sql`
      SELECT * FROM knowledge_base_pages 
      WHERE id = ${id} AND organization_id = ${organization_id}
    `;

    if (!existingPage) {
      return res.status(404).json({ error: 'Page not found' });
    }

    // Delete associated files first
    await sql`DELETE FROM knowledge_base_files WHERE page_id = ${id}`;

    // Delete the page
    await sql`DELETE FROM knowledge_base_pages WHERE id = ${id}`;

    return res.status(200).json({ message: 'Page deleted successfully' });
  } catch (error) {
    console.error('Delete page error:', error);
    return res.status(500).json({ error: 'Failed to delete page' });
  }
}
