# Supabase Database Migration Instructions

## Overview
The Supabase database has been partially set up with many of the required tables. However, some tables are missing and need to be created manually through the Supabase Dashboard.

## Current Status

### ✅ Existing Tables
The following tables already exist in your Supabase database:
- attendance
- belt_promotions
- belt_ranks
- class_enrollments
- classes
- event_registrations
- events
- instructors
- locations
- martial_arts_styles
- organizations
- payments
- profiles
- programs
- student_belt_ranks
- student_programs
- students
- user_profiles
- user_roles

### ❌ Missing Tables
The following tables need to be created:
- leads
- campaigns
- lead_source_metrics
- class_attendance
- knowledge_base_pages
- knowledge_base_files
- users (custom extension of auth.users)

### ⚠️ Security Issues
Several tables have RLS enabled but no policies defined. You should add RLS policies after creating the missing tables.

## Migration Steps

### Option 1: Using Supabase Dashboard SQL Editor (Recommended)

1. **Access the SQL Editor**
   - Go to https://supabase.com/dashboard/project/yhyxsvcetlrdqpgullvl/sql
   - Click on "SQL Editor" in the left sidebar

2. **Run the Migration SQL**
   - Copy the entire SQL content from `backend/supabase/migrations/20250907221126_create_missing_tables.sql`
   - Paste it into the SQL Editor
   - Click "Run" to execute

3. **Verify the Migration**
   - Check that all tables are created successfully
   - Review any error messages if the migration fails

### Option 2: Using Supabase CLI (Requires Database Password)

1. **Get your database password**
   - Go to https://supabase.com/dashboard/project/yhyxsvcetlrdqpgullvl/settings/database
   - Copy your database password

2. **Run the migration**
   ```bash
   cd backend
   npx supabase db push --password YOUR_DATABASE_PASSWORD
   ```

## Post-Migration Steps

### 1. Set up RLS Policies
After creating the tables, you need to add Row Level Security policies. Here's a basic example for each new table:

```sql
-- Example RLS policies for leads table
CREATE POLICY "Users can view leads in their organization" ON public.leads
  FOR SELECT USING (
    organization_id IN (
      SELECT organization_id FROM public.user_roles 
      WHERE user_id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Admins can insert leads" ON public.leads
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND organization_id = leads.organization_id
      AND role IN ('admin', 'super_admin')
      AND is_active = true
    )
  );

-- Similar policies should be created for UPDATE and DELETE operations
```

### 2. TypeScript Types
The TypeScript types have been generated and saved to `frontend/src/types/supabase.ts`. These types are ready to use in your frontend application.

### 3. Update Frontend Code
Update your frontend components to use the new Supabase types:

```typescript
import { Database } from '@/types/supabase';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
```

## Database Schema Overview

### Core Tables
- **organizations**: Multi-tenant organization management
- **locations**: Physical locations for each organization
- **users**: Extended user information (linked to auth.users)
- **user_roles**: Role-based access control

### Student Management
- **students**: Student records
- **student_programs**: Program enrollments
- **student_belt_ranks**: Belt progression tracking
- **attendance**: Class attendance records

### Lead & Marketing
- **leads**: Lead tracking and conversion
- **campaigns**: Marketing campaign management
- **lead_source_metrics**: Lead source analytics

### Program & Class Management
- **programs**: Training programs
- **classes**: Class schedules
- **class_enrollments**: Student class registrations
- **class_attendance**: Attendance tracking

### Financial
- **payments**: Payment records and tracking

### Knowledge Base
- **knowledge_base_pages**: Documentation pages
- **knowledge_base_files**: File attachments

## Troubleshooting

### Authentication Issues
If you encounter authentication errors when pushing migrations:
1. Ensure you're using the correct database password
2. Check that your Supabase project is not paused
3. Try using the SQL Editor in the Dashboard instead

### Migration Failures
If the migration fails:
1. Check for any existing enum types that might conflict
2. Ensure all referenced tables exist before creating foreign keys
3. Review the error message for specific constraint violations

## Next Steps

1. Complete the migration using one of the options above
2. Set up comprehensive RLS policies for all tables
3. Test the database operations through your application
4. Consider setting up database backups and monitoring

## Support

For any issues:
- Supabase Documentation: https://supabase.com/docs
- Database Linter (Security Advisor): https://supabase.com/dashboard/project/yhyxsvcetlrdqpgullvl/advisors/security
- Support: https://supabase.com/dashboard/support/new