# DojoCRM - Direct NEON Integration

## Overview

DojoCRM has been migrated from Vercel serverless functions to a direct NEON PostgreSQL integration with an Express.js backend. This provides better performance, easier development, and more control over the application architecture.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   NEON DB       │
│   (React/Vite)  │◄──►│   (Express.js)  │◄──►│   (PostgreSQL)  │
│   Port: 5173    │    │   Port: 3001    │    │   Cloud         │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Frontend (React + Vite)
- **Path**: `./frontend/`
- **Port**: 5173 (development)
- **Main Features**:
  - React with TypeScript
  - Tailwind CSS for styling
  - Direct API calls to Express backend
  - Authentication context management

### Backend (Express.js + Drizzle ORM)
- **Path**: `./backend/`
- **Port**: 3001 (development)
- **Main Features**:
  - Express.js REST API
  - Drizzle ORM for database operations
  - JWT authentication
  - File upload with Cloudinary
  - Request validation with Joi
  - Rate limiting and security middleware

### Database (NEON PostgreSQL)
- **Provider**: NEON (serverless PostgreSQL)
- **ORM**: Drizzle ORM
- **Schema**: Located in `backend/src/db/schema.ts`

## Quick Start

### Prerequisites
- Node.js 18+
- NEON PostgreSQL database
- Cloudinary account (for file uploads)

### Installation

1. **Clone and install dependencies:**
   ```bash
   npm install
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Set up environment variables:**
   
   Backend (`.env` in `./backend/`):
   ```bash
   DATABASE_URL=your_neon_database_url
   JWT_SECRET=your_jwt_secret_key
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   PASSWORD_SALT=your_password_salt
   PORT=3001
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```

   Frontend (`.env` in `./frontend/`):
   ```bash
   VITE_API_BASE_URL=http://localhost:3001/api
   VITE_APP_ENV=development
   ```

3. **Set up the database:**
   ```bash
   npm run setup-db
   ```

4. **Start development servers:**
   ```bash
   npm run dev
   ```

   This will start both backend (port 3001) and frontend (port 5173) simultaneously.

## Available Scripts

### Root Level
- `npm run dev` - Start both frontend and backend in development mode
- `npm run backend:dev` - Start only the backend server
- `npm run frontend:dev` - Start only the frontend server
- `npm run backend:build` - Build the backend for production
- `npm run frontend:build` - Build the frontend for production
- `npm run setup-db` - Set up the database schema

### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:generate` - Generate database migrations
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Drizzle Studio

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user info

### Knowledge Base
- `GET /api/knowledge-base` - Get all pages (with pagination)
- `GET /api/knowledge-base/:id` - Get page by ID
- `GET /api/knowledge-base/slug/:slug` - Get page by slug
- `POST /api/knowledge-base` - Create new page
- `PUT /api/knowledge-base/:id` - Update page
- `DELETE /api/knowledge-base/:id` - Delete page
- `GET /api/knowledge-base/search` - Search pages

### Files
- `POST /api/files/upload` - Upload file
- `GET /api/files` - Get files (optionally filtered by page)
- `DELETE /api/files/:id` - Delete file

## Database Schema

The database uses the following main tables:
- `users` - User accounts and authentication
- `organizations` - Organization/school management
- `knowledge_base_pages` - Knowledge base content
- `knowledge_base_files` - File attachments

See `backend/src/db/schema.ts` for the complete schema definition.

## Migration from Vercel

### What Changed
1. **Removed Vercel Dependencies**:
   - Removed `@vercel/node`
   - Removed Vercel configuration files
   - Removed serverless API functions

2. **Added Express.js Backend**:
   - Full-featured Express server
   - Centralized middleware
   - Better error handling
   - Structured routing

3. **Updated Frontend**:
   - New backend API client (`src/lib/backendAPI.ts`)
   - Updated authentication context
   - Environment variable changes

### Benefits
- **Better Development Experience**: Full-stack development with hot reload
- **Improved Performance**: Direct database connections, no cold starts
- **Enhanced Security**: Centralized authentication and validation
- **Easier Debugging**: Full control over the server and request lifecycle
- **Cost Effective**: No serverless function execution costs

### Backwards Compatibility
The frontend components remain largely unchanged due to the API wrapper layer that maintains the same interface while using the new backend.

## Deployment

### Backend Deployment
Deploy the Express server to any Node.js hosting provider:
- Railway
- Render
- DigitalOcean App Platform
- AWS EC2/ECS
- Google Cloud Run

### Frontend Deployment
Deploy the static frontend to any static hosting provider:
- Netlify
- Vercel (frontend only)
- GitHub Pages
- AWS S3 + CloudFront
- Cloudflare Pages

### Environment Variables
Make sure to set the appropriate environment variables in your hosting provider:
- Backend: Database URL, JWT secret, Cloudinary credentials
- Frontend: Backend API URL

## Development Guidelines

### Adding New API Endpoints
1. Create route handler in `backend/src/routes/`
2. Add validation schema in `backend/src/middleware/validation.ts`
3. Update frontend API client in `frontend/src/lib/backendAPI.ts`

### Database Changes
1. Update schema in `backend/src/db/schema.ts`
2. Generate migration: `npm run db:generate`
3. Apply migration: `npm run db:migrate`

### Security Considerations
- Always validate input data
- Use JWT tokens for authentication
- Implement rate limiting
- Sanitize user content
- Use HTTPS in production

## Troubleshooting

### Common Issues
1. **CORS Errors**: Check `FRONTEND_URL` in backend environment
2. **Database Connection**: Verify `DATABASE_URL` format
3. **File Upload Issues**: Check Cloudinary configuration
4. **Authentication Errors**: Verify JWT secret is consistent

### Logs
- Backend logs: Console output from Express server
- Frontend logs: Browser developer console
- Database logs: Available in NEON dashboard

## Contributing

1. Create feature branch
2. Make changes
3. Test locally with `npm run dev`
4. Submit pull request

## Support

For issues and questions, please create an issue in the project repository.
