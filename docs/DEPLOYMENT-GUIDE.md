# DojoCRM Serverless Deployment Guide

## Quick Start

This guide will help you deploy the DojoCRM Knowledge Base system to production.

## Prerequisites

1. **Neon Account**: Sign up at [neon.tech](https://neon.tech)
2. **Vercel Account**: Sign up at [vercel.com](https://vercel.com)
3. **Cloudinary Account**: Sign up at [cloudinary.com](https://cloudinary.com)
4. **Node.js**: Version 18+ installed locally

## Step 1: Database Setup (Neon)

1. Create a new Neon project
2. Copy your connection string (DATABASE_URL)
3. The database schema will be created automatically on first API call

## Step 2: Environment Variables

Create a `.env.local` file in the `/api` directory:

```bash
# Database
DATABASE_URL=postgresql://username:password@host/database?sslmode=require

# Authentication (generate a secure random string)
PASSWORD_SALT=your_super_secure_random_salt_here

# Cloudinary (from your Cloudinary dashboard)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key  
CLOUDINARY_API_SECRET=your_api_secret
```

## Step 3: Deploy API (Vercel)

```bash
# Navigate to API directory
cd api

# Install dependencies
npm install

# Deploy to Vercel
npx vercel --prod

# Set environment variables in Vercel dashboard
# Or use CLI: vercel env add
```

## Step 4: Deploy Frontend

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies  
npm install

# Update API_BASE_URL in src/lib/serverlessAPI.ts
# Set to your Vercel API domain

# Build and deploy
npm run build
npx vercel --prod
```

## Step 5: Initialize Database

Make a GET request to any API endpoint to trigger schema creation:

```bash
curl https://your-api.vercel.app/api/pages?organization_id=test
```

## Step 6: Create First User

Register your first user via the API:

```bash
curl -X POST https://your-api.vercel.app/api/auth?action=register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "securepassword",
    "firstName": "Admin",
    "lastName": "User",
    "organizationId": "default-org"
  }'
```

## Production Checklist

- [ ] Database schema created
- [ ] Environment variables set in Vercel
- [ ] API endpoints responding
- [ ] Frontend deployed and accessible  
- [ ] File uploads working (test with Cloudinary)
- [ ] Authentication flow working
- [ ] CORS headers configured properly

## Security Considerations

1. **Environment Variables**: Never commit .env files
2. **Password Salt**: Use a strong, unique salt
3. **Database**: Enable connection pooling in Neon
4. **CORS**: Configure appropriate origins for production

## Monitoring & Maintenance

- **Vercel Dashboard**: Monitor function invocations and errors
- **Neon Dashboard**: Monitor database usage and performance  
- **Cloudinary Dashboard**: Monitor storage usage and bandwidth

## Cost Optimization Tips

1. **Neon**: Use auto-scaling to reduce idle costs
2. **Vercel**: Functions have generous free tier
3. **Cloudinary**: Optimize images to reduce bandwidth costs
4. **Caching**: Implement appropriate caching strategies

## Troubleshooting

### Common Issues

**Database Connection Errors**
- Verify DATABASE_URL format
- Check Neon project is active
- Ensure SSL mode is enabled

**Function Timeout Errors**  
- Optimize database queries
- Check for blocking operations
- Verify Vercel function limits

**File Upload Failures**
- Verify Cloudinary credentials
- Check file size limits
- Ensure CORS is configured

**Authentication Issues**
- Verify PASSWORD_SALT is set
- Check session token format
- Ensure proper headers are sent

## Next Steps

Once deployed, you can:

1. **Create Content**: Start adding knowledge base pages
2. **Customize**: Modify the frontend to match your branding
3. **Scale**: Add additional features as needed
4. **Monitor**: Set up alerting for errors and performance

## Support

For issues with this implementation, check:
- Vercel logs for function errors
- Neon dashboard for database issues  
- Cloudinary dashboard for file upload problems

The serverless architecture provides excellent observability through each service's dashboard.
