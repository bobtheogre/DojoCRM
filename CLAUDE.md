# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Quick Start
```bash
# Install dependencies for both frontend and backend
npm install  # in root directory
cd backend && npm install
cd ../frontend && npm install

# Run both frontend and backend concurrently
npm run dev:concurrent  # from root directory

# Or run individually:
npm run backend:dev   # Backend on port 3001
npm run frontend:dev  # Frontend on port 5173
```

### Database Management

#### Using Supabase MCP Tools (Preferred)
Claude Code has integrated Supabase MCP tools for automatic database management. Use these MCP commands directly:

- `mcp__supabase__list_migrations` - List all migrations in the database
- `mcp__supabase__apply_migration` - Apply a new migration (for DDL operations)
- `mcp__supabase__execute_sql` - Execute raw SQL (for DML operations only)
- `mcp__supabase__list_tables` - List all tables in one or more schemas
- `mcp__supabase__get_advisors` - Check for security vulnerabilities or performance improvements

Example usage for applying migrations:
1. Use `mcp__supabase__apply_migration` with a name and SQL query for schema changes
2. The migration will be automatically tracked in the database
3. Use `mcp__supabase__get_advisors` after DDL changes to check for missing RLS policies

#### Manual Database Commands
```bash
# From backend directory:
npm run migrate        # Run pending migrations
npm run db:studio      # Open Drizzle Studio for database management
npm run setup-db       # Initial database setup (runs setup-database.ts)
```

### Build Commands
```bash
# Backend (from backend/):
npm run build         # TypeScript compilation
npm start            # Production server

# Frontend (from frontend/):
npm run build        # Vite production build
npm run preview      # Preview production build
```

## Architecture Overview

### Tech Stack
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS + Supabase Client
- **Backend**: Express + TypeScript + Drizzle ORM + PostgreSQL (Supabase)
- **Authentication**: Supabase Auth with JWT tokens
- **Database**: PostgreSQL via Supabase with Drizzle ORM for type-safe queries

### Project Structure
```
DojoCRM/
├── frontend/               # React SPA
│   ├── src/
│   │   ├── components/    # React components (Dashboard, StudentProfile, etc.)
│   │   ├── contexts/      # React contexts (AuthContext with Supabase)
│   │   ├── hooks/         # Custom hooks (useAuth, useCrmData, useApi)
│   │   ├── services/      # API service layer
│   │   └── utils/         # Utility functions
│   └── supabase.ts        # Supabase client configuration
│
└── backend/               # Express API
    ├── src/
    │   ├── db/
    │   │   ├── schema.ts     # Drizzle schema definitions
    │   │   ├── connection.ts # Database connection setup
    │   │   └── migrations/   # SQL migration files
    │   ├── routes/          # API endpoints (auth, leads, classes, programs)
    │   ├── middleware/      # Auth middleware with JWT validation
    │   └── scripts/         # Database setup and migration scripts
    └── drizzle.config.ts    # Drizzle ORM configuration
```

### Key API Routes
- `/api/auth/*` - Authentication endpoints (login, register, verify)
- `/api/leads/*` - Lead management CRUD operations
- `/api/programs/*` - Training program management
- `/api/classes/*` - Class scheduling and attendance

### Database Schema Highlights
The system uses a comprehensive martial arts CRM schema with:
- Multi-tenant organization support
- User roles: super_admin, admin, instructor, staff, student
- Core entities: students, leads, classes, programs, payments, knowledge_base
- Proper foreign key relationships and enums for status tracking

### Authentication Flow
1. Frontend uses Supabase Auth client for user authentication
2. JWT tokens are stored and auto-refreshed by Supabase client
3. API requests include Bearer token in Authorization header
4. Backend middleware validates tokens with Supabase
5. User context (`req.user`) includes organization_id for data isolation

### Environment Configuration
Required environment variables:
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Service role key (backend only)
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - JWT signing secret (if using custom JWT)
- `PORT` - Server port (default: 3001 for backend)

### Development Notes
- Frontend runs on port 5173 (Vite default)
- Backend runs on port 3001
- CORS is configured for localhost:5173 in development
- Rate limiting: 100 requests per 15 minutes per IP
- Database uses Drizzle ORM with type-safe schema definitions
- Authentication transitioning from Stack Auth to Supabase Auth (some legacy code remains)
- Supabase MCP tools are available for direct database operations (migrations, SQL execution, monitoring)

### Testing Approach
Currently no test framework is configured. When implementing tests:
- Consider Jest for unit tests
- Consider Vitest for frontend testing (Vite-native)
- Database migrations should be tested in a staging environment first

### Supabase MCP Tools Available

The following Supabase MCP tools are integrated and can be used directly:

**Database Operations:**
- `mcp__supabase__list_tables` - List all tables in schemas
- `mcp__supabase__list_extensions` - List database extensions
- `mcp__supabase__list_migrations` - View all applied migrations
- `mcp__supabase__apply_migration` - Apply new DDL migrations
- `mcp__supabase__execute_sql` - Execute DML queries
- `mcp__supabase__get_advisors` - Security and performance checks

**Edge Functions:**
- `mcp__supabase__list_edge_functions` - List deployed functions
- `mcp__supabase__deploy_edge_function` - Deploy new edge functions

**Monitoring:**
- `mcp__supabase__get_logs` - Get service logs (api, auth, storage, etc.)
- `mcp__supabase__get_project_url` - Get project API URL
- `mcp__supabase__get_anon_key` - Get anonymous API key
- `mcp__supabase__generate_typescript_types` - Generate TypeScript types

**Branching (Development):**
- `mcp__supabase__create_branch` - Create development branches
- `mcp__supabase__list_branches` - List all branches
- `mcp__supabase__merge_branch` - Merge branch to production
- `mcp__supabase__reset_branch` - Reset branch migrations
- `mcp__supabase__rebase_branch` - Rebase on production

### Common Tasks

#### Adding a New API Route
1. Create route file in `backend/src/routes/`
2. Define schema validation using Joi if needed
3. Add authentication middleware: `router.use(authMiddleware)`
4. Register route in `backend/src/index.ts`

#### Adding a New Database Table

##### Using Supabase MCP (Recommended)
1. Update schema in `backend/src/db/schema.ts`
2. Generate migration SQL from your schema changes
3. Apply migration using MCP: `mcp__supabase__apply_migration` with a descriptive name and SQL
4. Verify with `mcp__supabase__list_tables` and `mcp__supabase__get_advisors`
5. Update relevant API routes and frontend services

##### Manual Method
1. Update schema in `backend/src/db/schema.ts`
2. Generate migration: `npm run db:generate` (from backend/)
3. Run migration: `npm run migrate`
4. Update relevant API routes and frontend services

#### Updating Frontend Components
1. Components use TypeScript - maintain type definitions
2. Use existing hooks: `useAuth()` for authentication, `useApi()` for API calls
3. Follow existing patterns for state management and API integration
4. Tailwind CSS for styling - use existing utility classes