# DojoCRM - Serverless Knowledge Base

## 🚀 **New Serverless Architecture**

We've migrated from Express backend to a serverless architecture using:

- **Database**: Neon PostgreSQL with serverless driver
- **Authentication**: Neon Auth (Beta) - Built-in auth with teams/organizations
- **API**: Vercel Serverless Functions
- **File Storage**: Cloudinary
- **Frontend**: React with Vite

## 📁 **Project Structure**

```
DojoCRM/
├── api/                    # Serverless API functions
│   ├── pages.ts           # Knowledge Base pages CRUD
│   ├── pages/[id].ts      # Single page operations
│   ├── files.ts           # File upload/management
│   └── src/
│       └── db/
│           ├── connection.ts  # Neon serverless connection
│           └── schema.ts     # Database schema creation
├── frontend/              # React frontend (existing)
└── docs/                 # Documentation
```

## 🔧 **Setup**

### 1. Install API Dependencies
```bash
cd api
npm install
```

### 2. Environment Variables
Create `.env.local` in the `api` folder:
```
NEON_DATABASE_URL=postgresql://user:pass@host/db
NEON_AUTH_SECRET=your-auth-secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### 3. Deploy to Vercel
```bash
npm run deploy
```

## 🔑 **Authentication**

- Using **Neon Auth** (Beta) for built-in authentication
- Automatic user/team sync to PostgreSQL
- No custom JWT implementation needed
- Built-in support for organizations and roles

## 📡 **API Endpoints**

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/pages` | GET | List knowledge base pages |
| `/api/pages` | POST | Create new page |
| `/api/pages/[id]` | GET | Get single page |
| `/api/pages/[id]` | PUT | Update page |
| `/api/pages/[id]` | DELETE | Delete page |
| `/api/files` | POST | Upload file |
| `/api/files/[id]` | DELETE | Delete file |

## 🎯 **Benefits of Serverless**

- ✅ **Cheaper hosting** - Only pay for usage
- ✅ **Auto-scaling** - Handles traffic spikes automatically  
- ✅ **Built-in auth** - Neon Auth handles user management
- ✅ **Simpler deployment** - No server management
- ✅ **Edge performance** - Functions run close to users

## 🔄 **Migration Status**

- ✅ **Cleaned up** Express backend
- ✅ **Created** serverless API structure
- ✅ **Setup** Neon database schema
- 🔄 **In Progress**: Frontend integration with Neon Auth
- ⏳ **Pending**: File upload endpoints
- ⏳ **Pending**: Frontend API client updates

## 🚀 **Next Steps**

1. Install dependencies and setup Neon Auth in frontend
2. Create file upload serverless functions
3. Update frontend to use new serverless API
4. Deploy to Vercel
5. Migrate existing data from Supabase to Neon

This serverless architecture will be much simpler to maintain and cheaper to operate than the Express server approach!
