# Knowledge Base CMS - Serverless Implementation

A wiki-type Content Management System built with serverless architecture for cost-effective hosting and scalability.

## Architecture Overview

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Supabase Edge Functions (Deno runtime)
- **Database**: Supabase PostgreSQL with Row Level Security
- **Storage**: Supabase Storage for file uploads
- **Hosting**: Vercel for frontend, Supabase for backend
- **Cost**: ~$25-30/month (vs $40-80 with traditional hosting)

## Features

✅ **Create Pages**: Rich content creation with markdown support  
✅ **Content Management**: Full CRUD operations for knowledge base articles  
✅ **File Uploads**: Support for images (.jpg, .png, .svg) and documents (.pdf)  
✅ **Organize Content**: Categories, tags, and search functionality  
✅ **Student Access**: Published content visible to authenticated students  
✅ **Access Control**: Organization-based content isolation  
✅ **Admin Interface**: Complete management dashboard for instructors  

## Project Structure

```
├── frontend/                          # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── KnowledgeBase.tsx      # Student view component
│   │   │   └── KnowledgeBaseAdmin.tsx # Admin interface
│   │   └── lib/
│   │       ├── knowledgeBaseAPI.ts    # API client for Edge Functions
│   │       └── supabase.ts            # Supabase configuration
├── supabase/
│   ├── functions/
│   │   ├── pages/                     # Knowledge Base pages CRUD API
│   │   │   └── index.ts
│   │   └── files/                     # File upload and management API
│   │       └── index.ts
│   └── migrations/
│       └── 001_knowledge_base.sql     # Database schema with RLS policies
```

## Quick Start

### 1. Database Setup

Deploy the database schema to Supabase:

```sql
-- Run the migration in Supabase SQL Editor
-- File: supabase/migrations/001_knowledge_base.sql
```

This creates:
- `knowledge_base_pages` table with full-text search
- `knowledge_base_files` table for file attachments  
- Row Level Security policies for organization isolation
- Storage bucket for file uploads
- Indexes for performance

### 2. Deploy Edge Functions

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-id

# Deploy functions
supabase functions deploy pages
supabase functions deploy files
```

### 3. Frontend Configuration

```bash
cd frontend

# Copy environment template
cp .env.example .env.local

# Edit .env.local with your Supabase credentials
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Install dependencies (already done)
npm install

# Start development server
npm run dev
```

### 4. Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy from frontend directory
cd frontend
vercel --prod
```

## API Endpoints

### Pages API (`/functions/v1/pages`)

- `GET /pages` - List pages with filtering
- `POST /pages` - Create new page
- `PUT /pages?id=:id` - Update existing page
- `DELETE /pages?id=:id` - Delete page

**Query Parameters:**
- `published=true/false` - Filter by publication status
- `category=:category` - Filter by category
- `slug=:slug` - Get page by slug
- `id=:id` - Get specific page

### Files API (`/functions/v1/files`)

- `GET /files` - List files with filtering
- `POST /files` - Upload new file
- `DELETE /files?id=:id` - Delete file

**Upload Formats:**
- Images: JPG, PNG, SVG
- Documents: PDF
- Max size: 10MB per file

## Authentication & Authorization

- **User Authentication**: Supabase Auth with email/password
- **Organization Isolation**: Users only see content from their organization
- **Role-Based Access**: Instructors can create/edit, students can view published content
- **Row Level Security**: Database-level access control

## Security Features

- ✅ JWT token validation on all API calls
- ✅ Organization-based data isolation  
- ✅ File type and size validation
- ✅ SQL injection prevention with parameterized queries
- ✅ CORS protection
- ✅ Row Level Security policies

## Development Workflow

### Adding New Features

1. **Database Changes**: Add migrations to `supabase/migrations/`
2. **API Changes**: Update Edge Functions in `supabase/functions/`
3. **Frontend Updates**: Update components and API client
4. **Testing**: Test locally before deployment

### Local Development

```bash
# Start Supabase locally (optional)
supabase start

# Start frontend development server
cd frontend && npm run dev

# Functions are deployed to Supabase cloud for development
```

## Cost Breakdown

**Monthly Costs (~$25-30):**
- Supabase Pro: $25/month (includes database, auth, storage, edge functions)
- Vercel Hobby: Free (or Pro $20/month for team features)
- Domain: ~$12/year

**vs Traditional Hosting (~$40-80):**
- VPS/Cloud Server: $20-40/month
- Database: $15-25/month  
- File Storage: $5-10/month
- SSL/CDN: $5-10/month

## Performance Features

- ✅ **Database Indexing**: Optimized queries with proper indexes
- ✅ **Edge Functions**: Global distribution via Supabase edge network
- ✅ **File CDN**: Supabase Storage with global CDN
- ✅ **Frontend Caching**: Vercel's edge caching
- ✅ **Search Optimization**: PostgreSQL full-text search

## Monitoring & Analytics

- **Supabase Dashboard**: Database performance, API usage
- **Vercel Analytics**: Frontend performance, page views
- **Error Tracking**: Built-in error handling and logging

## Future Enhancements

### Phase 2 (Rich Editor)
- [ ] Integrate rich text editor (TipTap, Quill, or similar)
- [ ] WYSIWYG content creation
- [ ] Image embedding within content

### Phase 3 (Advanced Features)  
- [ ] Content versioning and revision history
- [ ] Comments and collaboration features
- [ ] Advanced permissions (role-based editing)
- [ ] Content scheduling and drafts

### Phase 4 (Analytics)
- [ ] Page view analytics
- [ ] Search analytics  
- [ ] User engagement metrics

## Troubleshooting

### Common Issues

**1. Edge Functions Not Working**
- Check function deployment: `supabase functions list`
- Verify environment variables in Supabase dashboard
- Check function logs: `supabase functions logs pages`

**2. Database Permission Errors**
- Verify RLS policies are enabled
- Check user organization_id matches content
- Ensure user is authenticated

**3. File Upload Failures**
- Check file size (max 10MB)
- Verify file type (JPG, PNG, SVG, PDF only)
- Ensure storage bucket exists and is public

**4. Frontend API Errors**
- Verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
- Check if Edge Functions are deployed
- Verify user authentication token

## Support

For issues related to:
- **Supabase**: Check [Supabase documentation](https://supabase.com/docs)
- **Vercel**: Check [Vercel documentation](https://vercel.com/docs)
- **React/Vite**: Check respective documentation

---

**Knowledge Base CMS** - Built with serverless architecture for modern martial arts schools.  
Cost-effective, scalable, and secure content management.
