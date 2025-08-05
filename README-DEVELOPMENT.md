# DojoCRM - Complete Full-Stack Setup

## 🎯 Architecture Overview

DojoCRM now uses a **direct Express.js + NEON PostgreSQL** architecture (no Vercel serverless functions):

```
┌─────────────────┐    HTTP/API     ┌─────────────────┐    Direct SQL    ┌─────────────────┐
│   React Frontend│ ◄─────────────► │  Express Backend│ ◄───────────────► │ NEON PostgreSQL │
│   (Port 5173)   │                 │   (Port 3001)   │                   │    Database     │
└─────────────────┘                 └─────────────────┘                   └─────────────────┘
```

## 🚀 Quick Start

### 1. Start Development Environment

**Option A: Single Command (Recommended)**
```bash
npm run dev:concurrent
```

**Option B: PowerShell Script**
```bash
./start-dev-clean.ps1
```

**Option C: Manual**
```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend  
cd frontend && npm run dev
```

### 2. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/health

## 📋 Prerequisites

- Node.js 18+ 
- NEON PostgreSQL Database
- Git

## 🔧 Environment Setup

### 1. Backend Environment Variables

Create `backend/.env`:
```bash
# Database Configuration
DATABASE_URL=postgresql://username:password@your-neon-hostname/database?sslmode=require

# JWT Configuration  
JWT_SECRET=your-super-secure-jwt-secret-key
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Cloudinary (for file uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### 2. Frontend Environment Variables

Create `frontend/.env`:
```bash
VITE_API_BASE_URL=http://localhost:3001/api
```

## 📁 Project Structure

```
DojoCRM/
├── backend/                 # Express.js API Server
│   ├── src/
│   │   ├── index.ts        # Main server file
│   │   ├── routes/         # API route handlers
│   │   ├── middleware/     # Custom middleware
│   │   └── db/             # Database connection & schema
│   └── package.json
├── frontend/               # React + Vite Application  
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts (Auth, Theme)
│   │   └── lib/            # API clients & utilities
│   └── package.json
└── package.json           # Root workspace scripts
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user

### Knowledge Base
- `GET /api/knowledge-base` - List pages
- `POST /api/knowledge-base` - Create page
- `PUT /api/knowledge-base/:id` - Update page
- `DELETE /api/knowledge-base/:id` - Delete page

### File Management
- `POST /api/files/upload` - Upload files
- `GET /api/files` - List files
- `DELETE /api/files/:id` - Delete file

## 🛠️ Development Scripts

```bash
# Root workspace commands
npm run dev:concurrent          # Start both servers
npm run backend:dev            # Start backend only
npm run frontend:dev           # Start frontend only
npm run setup-db              # Initialize database

# Backend commands (from backend/)
npm run dev                   # Development server
npm run build                # Production build
npm start                    # Production server

# Frontend commands (from frontend/)  
npm run dev                  # Development server
npm run build               # Production build
npm run preview             # Preview production build
```

## 🗄️ Database Schema

The database uses Drizzle ORM with the following main tables:

- `users` - User accounts and authentication
- `organizations` - Multi-tenant organizations  
- `knowledge_base_pages` - Knowledge base articles
- `knowledge_base_files` - File attachments

Run `npm run setup-db` to initialize the database schema.

## 🔐 Authentication Flow

1. User registers/logs in via frontend
2. Backend validates credentials and issues JWT token
3. Frontend stores token in localStorage
4. Token included in API requests via Authorization header
5. Backend middleware validates token for protected routes

## 📦 Technology Stack

### Backend
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **NEON PostgreSQL** - Database
- **Drizzle ORM** - Database ORM
- **JWT** - Authentication
- **Joi** - Request validation
- **Cloudinary** - File storage

### Frontend  
- **React** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Context** - State management

## 🚢 Deployment

### Backend (Express.js)
- Deploy to platforms like Railway, Render, or DigitalOcean
- Ensure DATABASE_URL points to production NEON database
- Set NODE_ENV=production

### Frontend (React)
- Deploy to Vercel, Netlify, or static hosting
- Set VITE_API_BASE_URL to production backend URL
- Run `npm run build` for production bundle

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill all Node.js processes
taskkill /f /im node.exe

# Or use specific port
npx kill-port 3001
```

### Database Connection Issues
- Verify DATABASE_URL format
- Check NEON database connectivity
- Ensure SSL mode is enabled

### CORS Errors
- Backend CORS configured for localhost:5173
- Update FRONTEND_URL for production deployment

## 📚 Additional Resources

- [NEON Documentation](https://neon.tech/docs)
- [Drizzle ORM Guide](https://orm.drizzle.team/docs/overview)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)

---

**Status**: ✅ Ready for Development
**Last Updated**: August 3, 2025
