import { Router, Response } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { db } from '../db/connection';
import { knowledgeBaseFiles, knowledgeBasePages } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import { AuthenticatedRequest, authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    // Allow common file types
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'text/csv',
      'video/mp4',
      'video/webm',
      'audio/mpeg',
      'audio/wav',
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'));
    }
  },
});

// Upload file
router.post('/upload',
  authenticateToken,
  requireRole(['instructor', 'admin']),
  upload.single('file'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file provided' });
        return;
      }

      const { pageId, description } = req.body;
      const user = req.user!;

      // Verify page exists and user has access
      if (pageId) {
        const [page] = await db
          .select()
          .from(knowledgeBasePages)
          .where(
            and(
              eq(knowledgeBasePages.id, pageId),
              eq(knowledgeBasePages.organizationId, user.organizationId)
            )
          )
          .limit(1);

        if (!page) {
          res.status(404).json({ error: 'Page not found' });
          return;
        }
      }

      // Upload to Cloudinary
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: 'auto',
          folder: `dojocrm/${user.organizationId}/knowledge-base`,
          use_filename: true,
          unique_filename: true,
        },
        async (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error);
            res.status(500).json({ error: 'File upload failed' });
            return;
          }

          if (!result) {
            res.status(500).json({ error: 'Upload result not available' });
            return;
          }

          try {
            // Save file metadata to database
            const [newFile] = await db
              .insert(knowledgeBaseFiles)
              .values({
                fileName: req.file!.originalname,
                filePath: result.secure_url,
                publicId: result.public_id,
                fileSize: result.bytes,
                mimeType: req.file!.mimetype,
                description: description || null,
                pageId: pageId || null,
                uploadedBy: user.id,
                organizationId: user.organizationId,
              })
              .returning();

            res.status(201).json({ data: newFile });
          } catch (dbError) {
            console.error('Database error after upload:', dbError);
            // Try to delete the uploaded file from Cloudinary
            try {
              await cloudinary.uploader.destroy(result.public_id);
            } catch (deleteError) {
              console.error('Failed to delete file from Cloudinary:', deleteError);
            }
            res.status(500).json({ error: 'Failed to save file metadata' });
          }
        }
      );

      uploadStream.end(req.file.buffer);
    } catch (error) {
      console.error('Upload file error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Get files for a page
router.get('/page/:pageId', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { pageId } = req.params;
    const user = req.user!;

    // Verify page exists and user has access
    const [page] = await db
      .select()
      .from(knowledgeBasePages)
      .where(
        and(
          eq(knowledgeBasePages.id, pageId),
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

    const files = await db
      .select()
      .from(knowledgeBaseFiles)
      .where(eq(knowledgeBaseFiles.pageId, pageId));

    res.json({ data: files });
  } catch (error) {
    console.error('Get page files error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all files for organization
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = req.user!;
    const { limit = '20', offset = '0' } = req.query;

    const files = await db
      .select()
      .from(knowledgeBaseFiles)
      .where(eq(knowledgeBaseFiles.organizationId, user.organizationId))
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));

    res.json({ data: files });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete file
router.delete('/:id',
  authenticateToken,
  requireRole(['instructor', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user!;

      // Get file metadata
      const [file] = await db
        .select()
        .from(knowledgeBaseFiles)
        .where(
          and(
            eq(knowledgeBaseFiles.id, id),
            eq(knowledgeBaseFiles.organizationId, user.organizationId)
          )
        )
        .limit(1);

      if (!file) {
        res.status(404).json({ error: 'File not found' });
        return;
      }

      // Delete from Cloudinary
      try {
        await cloudinary.uploader.destroy(file.publicId);
      } catch (cloudinaryError) {
        console.error('Cloudinary delete error:', cloudinaryError);
        // Continue with database deletion even if Cloudinary fails
      }

      // Delete from database
      await db
        .delete(knowledgeBaseFiles)
        .where(eq(knowledgeBaseFiles.id, id));

      res.json({ message: 'File deleted successfully' });
    } catch (error) {
      console.error('Delete file error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

// Update file metadata
router.put('/:id',
  authenticateToken,
  requireRole(['instructor', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { description, pageId } = req.body;
      const user = req.user!;

      // Check if file exists and user has access
      const [existingFile] = await db
        .select()
        .from(knowledgeBaseFiles)
        .where(
          and(
            eq(knowledgeBaseFiles.id, id),
            eq(knowledgeBaseFiles.organizationId, user.organizationId)
          )
        )
        .limit(1);

      if (!existingFile) {
        res.status(404).json({ error: 'File not found' });
        return;
      }

      // If pageId is provided, verify the page exists
      if (pageId) {
        const [page] = await db
          .select()
          .from(knowledgeBasePages)
          .where(
            and(
              eq(knowledgeBasePages.id, pageId),
              eq(knowledgeBasePages.organizationId, user.organizationId)
            )
          )
          .limit(1);

        if (!page) {
          res.status(404).json({ error: 'Page not found' });
          return;
        }
      }

      const updateData: any = {
        updatedAt: new Date(),
      };

      if (description !== undefined) {
        updateData.description = description;
      }

      if (pageId !== undefined) {
        updateData.pageId = pageId;
      }

      const [updatedFile] = await db
        .update(knowledgeBaseFiles)
        .set(updateData)
        .where(eq(knowledgeBaseFiles.id, id))
        .returning();

      res.json({ data: updatedFile });
    } catch (error) {
      console.error('Update file error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;
