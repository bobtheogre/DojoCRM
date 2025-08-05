// File endpoints for getting files by page
// Handles retrieving files associated with a specific knowledge base page

import { VercelRequest, VercelResponse } from '@vercel/node';
import { neon } from '@neondatabase/serverless';

// Database connection
const sql = neon(process.env.DATABASE_URL!);

function setCorsHeaders(res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    setCorsHeaders(res);
    return res.status(200).end();
  }

  try {
    if (req.method === 'GET') {
      const { pageId } = req.query;
      const { organization_id } = req.query;

      if (!pageId || !organization_id) {
        return res.status(400).json({ 
          error: 'Page ID and organization ID are required' 
        });
      }

      // Get files for the page
      const files = await sql`
        SELECT * FROM knowledge_base_files 
        WHERE page_id = ${pageId as string} 
        AND organization_id = ${organization_id as string}
        ORDER BY created_at DESC
      `;

      setCorsHeaders(res);
      res.status(200).json({
        data: files
      });

    } else {
      setCorsHeaders(res);
      res.status(405).json({ 
        error: 'Method not allowed' 
      });
    }

  } catch (error) {
    console.error('Files by page endpoint error:', error);
    setCorsHeaders(res);
    res.status(500).json({ 
      error: 'Internal server error' 
    });
  }
}
