# NEON Database Authentication Setup Guide

This guide will walk you through setting up authentication and registration with your NEON PostgreSQL database.

## Prerequisites

1. **NEON Database Account**: Sign up at [neon.tech](https://neon.tech) if you haven't already
2. **Database Created**: Create a new database in your NEON console
3. **Connection String**: Get your database connection string from NEON console

## Step 1: Configure Environment Variables

1. **Get Your NEON Connection String**:
   - Go to your NEON console
   - Navigate to your database
   - Copy the connection string (it looks like this):
     ```
     postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/dbname?sslmode=require
     ```

2. **Update Backend Environment**:
   - Edit `backend/.env`
   - Replace the `DATABASE_URL` with your actual NEON connection string:
     ```env
     DATABASE_URL=your-actual-neon-connection-string-here
     JWT_SECRET=your-secure-jwt-secret-change-this
     JWT_EXPIRES_IN=7d
     BCRYPT_ROUNDS=12
     PORT=3001
     NODE_ENV=development
     FRONTEND_URL=http://localhost:5173
     ```

## Step 2: Set Up Database Schema

1. **Navigate to Backend Directory**:
   ```bash
   cd backend
   ```

2. **Install Dependencies** (if not already done):
   ```bash
   npm install
   ```

3. **Generate Database Schema**:
   ```bash
   npm run db:generate
   ```

4. **Set Up NEON Database**:
   ```bash
   npm run setup:neon
   ```

   This script will:
   - Test your database connection
   - Create all necessary tables (users, organizations, knowledge_base_pages, knowledge_base_files)
   - Create a test organization
   - Verify the setup

## Step 3: Test Authentication System

1. **Start the Backend Server**:
   ```bash
   npm run dev
   ```

2. **Run Authentication Tests** (in a new terminal):
   ```bash
   cd backend
   npm run test:auth
   ```

   This will test:
   - User registration
   - User login
   - JWT token generation
   - Protected route access
   - Invalid login protection

## Step 4: Frontend Integration

The frontend is already configured to work with the backend API. You can:

1. **Start Both Servers**:
   ```bash
   # From the project root
   npm run dev:concurrent
   ```

2. **Test Registration/Login**:
   - Open http://localhost:5173
   - Try registering a new user
   - Test login functionality

## Database Schema Overview

### Users Table
- `id`: UUID primary key
- `email`: Unique email address
- `password`: Bcrypt hashed password
- `firstName`, `lastName`: User names
- `schoolName`: Optional school/organization name
- `organizationId`: Reference to organization
- `role`: 'student', 'instructor', or 'admin'
- `isActive`: Account status
- `createdAt`, `updatedAt`: Timestamps

### Organizations Table
- `id`: UUID primary key
- `name`: Organization name
- `slug`: Unique URL-friendly identifier
- `description`: Optional description
- `createdAt`, `updatedAt`: Timestamps

### Knowledge Base Tables
- `knowledge_base_pages`: For storing knowledge base articles
- `knowledge_base_files`: For file attachments

## Security Features

✅ **Password Hashing**: Uses bcrypt with configurable rounds  
✅ **JWT Tokens**: Secure authentication tokens  
✅ **Input Validation**: Joi schema validation  
✅ **Rate Limiting**: Protection against brute force attacks  
✅ **CORS Protection**: Configured for frontend origin  
✅ **Helmet Security**: Security headers middleware  

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user profile (protected)

### Request Examples

**Registration**:
```json
POST /auth/register
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "firstName": "John",
  "lastName": "Doe",
  "schoolName": "Amazing Martial Arts Academy"
}
```

**Login**:
```json
POST /auth/login
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}
```

## Troubleshooting

### Connection Issues
- Verify your NEON database is running
- Check your IP is whitelisted in NEON console
- Ensure the connection string includes `?sslmode=require`

### Migration Issues
- Run `npm run db:generate` to create new migrations
- Check the generated SQL in `src/db/migrations/`

### Authentication Issues
- Verify JWT_SECRET is set in environment
- Check password meets requirements (letters, numbers, special chars)
- Ensure CORS is configured for your frontend URL

## Next Steps

1. **Customize User Roles**: Modify the role system in `src/db/schema.ts`
2. **Add Email Verification**: Implement email confirmation flow
3. **Password Reset**: Add forgot password functionality
4. **Social Login**: Integrate OAuth providers
5. **Advanced Security**: Add 2FA, session management

## Environment Variables Reference

```env
# Required
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
JWT_SECRET=your-super-secure-secret-key

# Optional (with defaults)
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

That's it! Your NEON authentication system should now be fully set up and ready to use. 🎉
