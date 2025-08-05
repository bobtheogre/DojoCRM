import { Router, Response } from 'express';
import { db } from '../db/connection';
import { knowledgeBasePages, knowledgeBaseFiles } from '../db/schema';
import { eq, and, desc, ilike, or } from 'drizzle-orm';
import { AuthenticatedRequest, authenticateToken, requireRole } from '../middleware/auth';
import { validateRequest, schemas } from '../middleware/validation';

const router = Router();

// Get all pages with filtering
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { published, category, slug, search, limit = '20', offset = '0' } = req.query;
    const user = req.user!;

    let query = db
      .select({
        id: knowledgeBasePages.id,
        title: knowledgeBasePages.title,
        slug: knowledgeBasePages.slug,
        content: knowledgeBasePages.content,
        isPublished: knowledgeBasePages.isPublished,
        createdBy: knowledgeBasePages.createdBy,
        organizationId: knowledgeBasePages.organizationId,
        createdAt: knowledgeBasePages.createdAt,
        updatedAt: knowledgeBasePages.updatedAt,
        tags: knowledgeBasePages.tags,
        category: knowledgeBasePages.category,
        metaDescription: knowledgeBasePages.metaDescription,
        viewCount: knowledgeBasePages.viewCount,
      })
      .from(knowledgeBasePages)
      .where(eq(knowledgeBasePages.organizationId, user.organizationId))
      .orderBy(desc(knowledgeBasePages.createdAt))
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));

    // Apply filters
    const conditions = [eq(knowledgeBasePages.organizationId, user.organizationId)];

    if (published !== undefined) {
      conditions.push(eq(knowledgeBasePages.isPublished, published === 'true'));
    }

    if (category) {
      conditions.push(eq(knowledgeBasePages.category, category as string));
    }

    if (slug) {
      conditions.push(eq(knowledgeBasePages.slug, slug as string));
    }

    if (search) {
      const searchTerm = `%${search}%`;
      conditions.push(
        or(
          ilike(knowledgeBasePages.title, searchTerm),
          ilike(knowledgeBasePages.category, searchTerm),
          ilike(knowledgeBasePages.metaDescription, searchTerm)
        )!
      );
    }

    // Only show published content to students, all content to instructors/admins
    if (user.role === 'student' && published === undefined) {
      conditions.push(eq(knowledgeBasePages.isPublished, true));
    }

    const pages = await db
      .select({
        id: knowledgeBasePages.id,
        title: knowledgeBasePages.title,
        slug: knowledgeBasePages.slug,
        content: knowledgeBasePages.content,
        isPublished: knowledgeBasePages.isPublished,
        createdBy: knowledgeBasePages.createdBy,
        organizationId: knowledgeBasePages.organizationId,
        createdAt: knowledgeBasePages.createdAt,
        updatedAt: knowledgeBasePages.updatedAt,
        tags: knowledgeBasePages.tags,
        category: knowledgeBasePages.category,
        metaDescription: knowledgeBasePages.metaDescription,
        viewCount: knowledgeBasePages.viewCount,
      })
      .from(knowledgeBasePages)
      .where(and(...conditions))
      .orderBy(desc(knowledgeBasePages.createdAt))
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));

    res.json({ data: pages });
  } catch (error) {
    console.error('Get pages error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single page by ID
router.get('/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const user = req.user!;

    const [page] = await db
      .select()
      .from(knowledgeBasePages)
      .where(
        and(
          eq(knowledgeBasePages.id, id),
          eq(knowledgeBasePages.organizationId, user.organizationId)
        )
      )
      .limit(1);

    if (!page) {
      res.status(404).json({ error: 'Page not found' });
      return;
    }

    // Check if student can access unpublished content
    if (user.role === 'student' && !page.isPublished) {
      res.status(403).json({ error: 'Page not accessible' });
      return;
    }

    // Increment view count
    await db
      .update(knowledgeBasePages)
      .set({ 
        viewCount: page.viewCount + 1,
        updatedAt: new Date()
      })
      .where(eq(knowledgeBasePages.id, id));

    // Get associated files
    const files = await db
      .select()
      .from(knowledgeBaseFiles)
      .where(eq(knowledgeBaseFiles.pageId, id));

    res.json({
      data: {
        ...page,
        viewCount: page.viewCount + 1,
        files
      }
    });
  } catch (error) {
    console.error('Get page error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new page
router.post('/', 
  authenticateToken,
  requireRole(['instructor', 'admin']),
  validateRequest(schemas.createPage),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { title, content, category, tags, isPublished, metaDescription } = req.body;
      const user = req.user!;

      // Generate slug from title
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();

      // Check if slug already exists in this organization
      const [existingPage] = await db
        .select({ id: knowledgeBasePages.id })
        .from(knowledgeBasePages)
        .where(
          and(
            eq(knowledgeBasePages.slug, slug),
            eq(knowledgeBasePages.organizationId, user.organizationId)
          )
        )
        .limit(1);

      if (existingPage) {
        res.status(400).json({ error: 'A page with this title already exists' });
        return;
      }

      const [newPage] = await db
        .insert(knowledgeBasePages)
        .values({
          title,
          slug,
          content,
          category: category || null,
          tags: tags || [],
          isPublished: isPublished || false,
          metaDescription: metaDescription || null,
          createdBy: user.id,
          organizationId: user.organizationId,
        })
        .returning();

      res.status(201).json({ data: newPage });
    } catch (error) {
      console.error('Create page error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Update page
router.put('/:id',
  authenticateToken,
  requireRole(['instructor', 'admin']),
  validateRequest(schemas.updatePage),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user!;
      const updateData = req.body;

      // Check if page exists and user has access
      const [existingPage] = await db
        .select()
        .from(knowledgeBasePages)
        .where(
          and(
            eq(knowledgeBasePages.id, id),
            eq(knowledgeBasePages.organizationId, user.organizationId)
          )
        )
        .limit(1);

      if (!existingPage) {
        res.status(404).json({ error: 'Page not found' });
        return;
      }

      // Generate new slug if title is being updated
      if (updateData.title && updateData.title !== existingPage.title) {
        const newSlug = updateData.title
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim();

        // Check if new slug already exists
        const [duplicateSlug] = await db
          .select({ id: knowledgeBasePages.id })
          .from(knowledgeBasePages)
          .where(
            and(
              eq(knowledgeBasePages.slug, newSlug),
              eq(knowledgeBasePages.organizationId, user.organizationId)
            )
          )
          .limit(1);

        if (duplicateSlug && duplicateSlug.id !== id) {
          res.status(400).json({ error: 'A page with this title already exists' });
          return;
        }

        updateData.slug = newSlug;
      }

      updateData.updatedAt = new Date();

      const [updatedPage] = await db
        .update(knowledgeBasePages)
        .set(updateData)
        .where(eq(knowledgeBasePages.id, id))
        .returning();

      res.json({ data: updatedPage });
    } catch (error) {
      console.error('Update page error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Delete page
router.delete('/:id',
  authenticateToken,
  requireRole(['instructor', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user!;

      // Check if page exists and user has access
      const [existingPage] = await db
        .select()
        .from(knowledgeBasePages)
        .where(
          and(
            eq(knowledgeBasePages.id, id),
            eq(knowledgeBasePages.organizationId, user.organizationId)
          )
        )
        .limit(1);

      if (!existingPage) {
        res.status(404).json({ error: 'Page not found' });
        return;
      }

      // Delete associated files first (this will trigger file cleanup in the files route)
      await db
        .delete(knowledgeBaseFiles)
        .where(eq(knowledgeBaseFiles.pageId, id));

      // Delete the page
      await db
        .delete(knowledgeBasePages)
        .where(eq(knowledgeBasePages.id, id));

      res.json({ message: 'Page deleted successfully' });
    } catch (error) {
      console.error('Delete page error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get categories
router.get('/meta/categories', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;

    const categories = await db
      .selectDistinct({ category: knowledgeBasePages.category })
      .from(knowledgeBasePages)
      .where(
        and(
          eq(knowledgeBasePages.organizationId, user.organizationId),
          // Only include published pages for students
          user.role === 'student' 
            ? eq(knowledgeBasePages.isPublished, true)
            : undefined
        )
      );

    const categoryList = categories
      .map(row => row.category)
      .filter(Boolean)
      .sort();

    res.json({ data: categoryList });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
