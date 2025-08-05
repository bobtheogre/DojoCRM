// File upload endpoint for Knowledge Base
// Handles uploading files to Cloudinary and storing metadata in database

import { VercelRequest, VercelResponse } from '@vercel/node';
import { neon } from '@neondatabase/serverless';
import { nanoid } from 'nanoid';
import { v2 as cloudinary } from 'cloudinary';
import multiparty from 'multiparty';

// Initialize Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

// Database connection
const sql = neon(process.env.DATABASE_URL!);

interface CloudinaryUploadResult {
  public_id: string;
  secure_url: string;
  bytes: number;
  format: string;
  resource_type: string;
}

function parseForm(req: VercelRequest): Promise<{ fields: any; files: any }> {
  return new Promise((resolve, reject) => {
    const form = new multiparty.Form();
    form.parse(req, (err: any, fields: any, files: any) => {
      if (err) reject(err);
      else resolve({ fields, files });
    });
  });
}

function setCorsHeaders(res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res);
    res.status(200).end();
    return;
  }

  try {
    if (req.method === 'POST') {
      // Upload file
      const { fields, files } = await parseForm(req);
      
      // Extract form data
      const organizationId = Array.isArray(fields.organizationId) 
        ? fields.organizationId[0] 
        : fields.organizationId;
      const pageId = Array.isArray(fields.pageId) 
        ? fields.pageId[0] 
        : fields.pageId;
      const description = Array.isArray(fields.description) 
        ? fields.description[0] 
        : fields.description;
      const uploadedBy = Array.isArray(fields.uploadedBy) 
        ? fields.uploadedBy[0] 
        : fields.uploadedBy || 'system';

      if (!organizationId) {
        setCorsHeaders(res);
        return res.status(400).json({ error: 'Organization ID is required' });
      }

      if (!files.file || !files.file[0]) {
        setCorsHeaders(res);
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const file = files.file[0];
      
      // Upload to Cloudinary
      const uploadResult = await new Promise<CloudinaryUploadResult>((resolve, reject) => {
        cloudinary.uploader.upload(
          file.path,
          {
            folder: `dojocrm/${organizationId}/knowledge-base`,
            resource_type: 'auto',
            use_filename: true,
            unique_filename: true,
          },
          (error: any, result: any) => {
            if (error) reject(error);
            else resolve(result as CloudinaryUploadResult);
          }
        );
      });

      // Save file metadata to database
      const fileId = nanoid();
      const now = new Date().toISOString();

      await sql`
        INSERT INTO knowledge_base_files (
          id, file_name, file_path, public_id, file_size, mime_type,
          description, page_id, uploaded_by, organization_id, created_at, updated_at
        ) VALUES (
          ${fileId}, ${file.originalFilename}, ${uploadResult.secure_url}, 
          ${uploadResult.public_id}, ${uploadResult.bytes}, ${file.headers['content-type']},
          ${description || null}, ${pageId || null}, ${uploadedBy}, ${organizationId}, 
          ${now}, ${now}
        )
      `;

      // Fetch the created file
      const [createdFile] = await sql`
        SELECT * FROM knowledge_base_files WHERE id = ${fileId}
      `;

      setCorsHeaders(res);
      res.status(201).json({
        data: createdFile
      });

    } else if (req.method === 'DELETE') {
      // Delete file
      const { id } = req.query;
      const { organization_id } = req.query;

      if (!id || !organization_id) {
        setCorsHeaders(res);
        return res.status(400).json({ error: 'File ID and organization ID are required' });
      }

      // Get file info first
      const [file] = await sql`
        SELECT * FROM knowledge_base_files 
        WHERE id = ${id as string} AND organization_id = ${organization_id as string}
      `;

      if (!file) {
        setCorsHeaders(res);
        return res.status(404).json({ error: 'File not found' });
      }

      // Delete from Cloudinary
      try {
        await cloudinary.uploader.destroy(file.public_id);
      } catch (error) {
        console.error('Failed to delete from Cloudinary:', error);
        // Continue with database deletion even if Cloudinary fails
      }

      // Delete from database
      await sql`
        DELETE FROM knowledge_base_files 
        WHERE id = ${id as string} AND organization_id = ${organization_id as string}
      `;

      setCorsHeaders(res);
      res.status(200).json({
        message: 'File deleted successfully'
      });

    } else {
      setCorsHeaders(res);
      res.status(405).json({ error: 'Method not allowed' });
    }

  } catch (error) {
    console.error('File endpoint error:', error);
    setCorsHeaders(res);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
}
