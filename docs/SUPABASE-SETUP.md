# Supabase Setup Guide for DojoCRM

## Prerequisites

1. **Supabase Account**: Sign up at [supabase.com](https://supabase.com)
2. **Project Access**: You'll need admin access to create and configure the project

## Step 1: Create Supabase Project

1. **Login to Supabase Dashboard**
   - Go to [app.supabase.com](https://app.supabase.com)
   - Sign in with your account

2. **Create New Project**
   - Click "New Project"
   - Choose your organization
   - Fill in project details:
     - **Name**: `DojoCRM`
     - **Database Password**: Generate a strong password (save this!)
     - **Region**: Choose closest to your users
     - **Pricing Plan**: Start with Free tier

3. **Wait for Project Creation**
   - Project setup takes 2-3 minutes
   - You'll get access to the dashboard once ready

## Step 2: Configure Project Settings

### Database Configuration

1. **Access Database Settings**
   - Go to Settings → Database
   - Note the following connection details:
     - **Host**: `db.xxx.supabase.co`
     - **Database name**: `postgres`
     - **Port**: `5432`
     - **User**: `postgres`
     - **Password**: (the one you set during creation)

2. **Connection String Format**
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   ```

### API Configuration

1. **Get API Keys**
   - Go to Settings → API
   - Copy the following:
     - **Project URL**: `https://[PROJECT-REF].supabase.co`
     - **Anon (public) key**: `eyJ...` (for client-side)
     - **Service role key**: `eyJ...` (for server-side, keep secret!)

## Step 3: Environment Configuration

### Backend (.NET) Configuration

Create or update `appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=db.[PROJECT-REF].supabase.co;Port=5432;Database=postgres;Username=postgres;Password=[YOUR-PASSWORD];SSL Mode=Require;"
  },
  "Supabase": {
    "Url": "https://[PROJECT-REF].supabase.co",
    "Key": "[SERVICE-ROLE-KEY]"
  }
}
```

### Frontend (Astro) Configuration

Update `frontend/.env`:

```env
# Supabase Configuration
PUBLIC_SUPABASE_URL=https://[PROJECT-REF].supabase.co
PUBLIC_SUPABASE_ANON_KEY=[ANON-KEY]

# Backend API
PUBLIC_API_BASE_URL=http://localhost:5086
```

## Step 4: Database Schema Deployment

### Using Supabase SQL Editor

1. **Open SQL Editor**
   - Go to SQL Editor in Supabase dashboard
   - Create a new query

2. **Execute Schema Creation**
   - Copy the SQL from `docs/DATABASE-SCHEMA.md`
   - Run each section in order:
     - Core tables
     - Indexes
     - RLS policies
     - Sample data

### Alternative: Migration Files

You can also create migration files in `supabase/migrations/`:

```sql
-- 001_initial_schema.sql
-- (Copy the schema SQL here)
```

## Step 5: Security Configuration

### Row Level Security (RLS)

1. **Enable RLS on all tables** (already in schema)
2. **Test policies** with different user roles
3. **Verify data isolation** between organizations

### Authentication Settings

1. **Configure Auth Settings**
   - Go to Authentication → Settings
   - Configure:
     - **Site URL**: `http://localhost:4321` (development)
     - **Redirect URLs**: Add your production domain later
     - **Email confirmations**: Enable if needed

2. **Email Templates**
   - Customize signup/reset email templates
   - Add your branding

## Step 6: Verification

### Test Database Connection

```sql
-- Test query in SQL Editor
SELECT 
    table_name, 
    table_type 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

### Test API Connection

```bash
# Test from frontend
curl https://[PROJECT-REF].supabase.co/rest/v1/organizations \
  -H "apikey: [ANON-KEY]" \
  -H "Authorization: Bearer [ANON-KEY]"
```

## Next Steps

After Supabase setup:

1. **Deploy Schema**: Run all SQL scripts from DATABASE-SCHEMA.md
2. **Configure Entity Framework**: Update .NET connection strings
3. **Test Authentication**: Verify user registration/login works
4. **Implement RLS**: Test data isolation between organizations

## Troubleshooting

### Common Issues

1. **Connection Timeouts**
   - Check SSL Mode requirement
   - Verify firewall settings

2. **Authentication Errors**
   - Verify API keys are correct
   - Check CORS settings in Supabase

3. **RLS Denying Access**
   - Test policies with proper user context
   - Use service role key for admin operations

### Support Resources

- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Supabase Community Discord](https://discord.supabase.com)

## Security Checklist

- [ ] Database password is strong and secure
- [ ] Service role key is kept secret (never in frontend)
- [ ] Anon key is used only for client-side operations
- [ ] RLS policies are properly tested
- [ ] SSL connections are enforced
- [ ] Environment variables are properly configured
- [ ] API keys are not committed to version control
