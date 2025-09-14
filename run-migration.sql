-- DojoCRM Database Migration
-- Run this script in Supabase SQL Editor
-- https://supabase.com/dashboard/project/yhyxsvcetlrdqpgullvl/sql

-- ============================================
-- STEP 1: Create missing enums
-- ============================================
DO $$ 
BEGIN
    -- Create lead_status_type enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'lead_status_type') THEN
        CREATE TYPE lead_status_type AS ENUM ('new', 'contacted', 'trial_scheduled', 'trial_attended', 'converted', 'lost');
    END IF;
    
    -- Create payment_status_type enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_status_type') THEN
        CREATE TYPE payment_status_type AS ENUM ('pending', 'completed', 'failed', 'refunded');
    END IF;
    
    -- Create class_status_type enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'class_status_type') THEN
        CREATE TYPE class_status_type AS ENUM ('scheduled', 'in_progress', 'completed', 'cancelled');
    END IF;
    
    -- Create campaign_type enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'campaign_type') THEN
        CREATE TYPE campaign_type AS ENUM ('awareness', 'conversion', 'retargeting', 'seasonal', 'event');
    END IF;
    
    -- Create campaign_status enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'campaign_status') THEN
        CREATE TYPE campaign_status AS ENUM ('active', 'paused', 'completed');
    END IF;
END $$;

-- ============================================
-- STEP 2: Create custom users table
-- ============================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  school_name VARCHAR(255),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL DEFAULT 'student',
  is_active BOOLEAN NOT NULL DEFAULT true,
  stack_auth_id VARCHAR(255) UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- STEP 3: Create leads table
-- ============================================
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  date_of_birth VARCHAR(10),
  guardian_name VARCHAR(100),
  guardian_email VARCHAR(255),
  guardian_phone VARCHAR(20),
  interested_program VARCHAR(200),
  source VARCHAR(100),
  source_details JSONB,
  campaign_id VARCHAR(255),
  utm_source VARCHAR(255),
  utm_medium VARCHAR(255),
  utm_campaign VARCHAR(255),
  utm_term VARCHAR(255),
  utm_content VARCHAR(255),
  referrer_url TEXT,
  landing_page TEXT,
  ip_address VARCHAR(45),
  device_type VARCHAR(50),
  browser VARCHAR(100),
  status lead_status_type NOT NULL DEFAULT 'new',
  notes TEXT,
  trial_class_date TIMESTAMPTZ,
  follow_up_date TIMESTAMPTZ,
  assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL,
  converted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- STEP 4: Create campaigns table
-- ============================================
CREATE TABLE IF NOT EXISTS public.campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  source VARCHAR(100) NOT NULL,
  type campaign_type NOT NULL,
  status campaign_status NOT NULL DEFAULT 'active',
  budget DECIMAL(10, 2),
  spent DECIMAL(10, 2) DEFAULT 0,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  target_metrics JSONB,
  actual_metrics JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.users(id) ON DELETE SET NULL
);

-- ============================================
-- STEP 5: Create lead_source_metrics table
-- ============================================
CREATE TABLE IF NOT EXISTS public.lead_source_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  source VARCHAR(100) NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  total_leads INTEGER DEFAULT 0,
  converted_leads INTEGER DEFAULT 0,
  total_revenue DECIMAL(10, 2) DEFAULT 0,
  cost_per_lead DECIMAL(10, 2),
  conversion_rate DECIMAL(5, 2),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- STEP 6: Create class_attendance table
-- ============================================
CREATE TABLE IF NOT EXISTS public.class_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  attended BOOLEAN NOT NULL DEFAULT false,
  checked_in_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- STEP 7: Create knowledge_base_pages table
-- ============================================
CREATE TABLE IF NOT EXISTS public.knowledge_base_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  content JSONB NOT NULL DEFAULT '{}',
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  tags TEXT[],
  category VARCHAR(100),
  meta_description TEXT,
  view_count INTEGER NOT NULL DEFAULT 0
);

-- ============================================
-- STEP 8: Create knowledge_base_files table
-- ============================================
CREATE TABLE IF NOT EXISTS public.knowledge_base_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(100) NOT NULL,
  file_size INTEGER NOT NULL,
  uploaded_by UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  page_id UUID REFERENCES public.knowledge_base_pages(id) ON DELETE SET NULL,
  storage_path TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  alt_text TEXT,
  description TEXT
);

-- ============================================
-- STEP 9: Update existing tables
-- ============================================

-- Update classes table
ALTER TABLE public.classes
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS scheduled_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS duration INTEGER,
ADD COLUMN IF NOT EXISTS status class_status_type DEFAULT 'scheduled';

-- Update students table
ALTER TABLE public.students 
ADD COLUMN IF NOT EXISTS belt_rank VARCHAR(50) DEFAULT 'White Belt',
ADD COLUMN IF NOT EXISTS join_date VARCHAR(10);

-- Update payments table
DO $$ 
BEGIN
  -- Check if status column exists with wrong type
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'payments' 
    AND column_name = 'status'
    AND data_type != 'USER-DEFINED'
  ) THEN
    ALTER TABLE public.payments DROP COLUMN status CASCADE;
  END IF;
  
  -- Add status column with correct type if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'payments' 
    AND column_name = 'status'
  ) THEN
    ALTER TABLE public.payments ADD COLUMN status payment_status_type NOT NULL DEFAULT 'pending';
  END IF;
END $$;

-- Add missing columns to payments
ALTER TABLE public.payments
ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50),
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS stripe_payment_intent_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS due_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.users(id) ON DELETE SET NULL;

-- ============================================
-- STEP 10: Create indexes for performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_leads_organization_id ON public.leads(organization_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_to ON public.leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_campaigns_organization_id ON public.campaigns(organization_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns(status);
CREATE INDEX IF NOT EXISTS idx_class_attendance_class_id ON public.class_attendance(class_id);
CREATE INDEX IF NOT EXISTS idx_class_attendance_student_id ON public.class_attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_pages_organization_id ON public.knowledge_base_pages(organization_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_pages_slug ON public.knowledge_base_pages(slug);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_files_organization_id ON public.knowledge_base_files(organization_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_files_page_id ON public.knowledge_base_files(page_id);

-- ============================================
-- STEP 11: Enable RLS on new tables
-- ============================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_source_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_base_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_base_files ENABLE ROW LEVEL SECURITY;

-- ============================================
-- STEP 12: Create basic RLS policies
-- ============================================

-- Policies for users table
CREATE POLICY "Users can view users in their organization" ON public.users
  FOR SELECT USING (
    organization_id IN (
      SELECT organization_id FROM public.user_roles 
      WHERE user_id = auth.uid() AND is_active = true
    )
  );

-- Policies for leads table
CREATE POLICY "Users can view leads in their organization" ON public.leads
  FOR SELECT USING (
    organization_id IN (
      SELECT organization_id FROM public.user_roles 
      WHERE user_id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Admins can manage leads" ON public.leads
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND organization_id = leads.organization_id
      AND role IN ('admin', 'super_admin', 'staff')
      AND is_active = true
    )
  );

-- Policies for campaigns table
CREATE POLICY "Users can view campaigns in their organization" ON public.campaigns
  FOR SELECT USING (
    organization_id IN (
      SELECT organization_id FROM public.user_roles 
      WHERE user_id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Admins can manage campaigns" ON public.campaigns
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND organization_id = campaigns.organization_id
      AND role IN ('admin', 'super_admin')
      AND is_active = true
    )
  );

-- Policies for class_attendance table
CREATE POLICY "Users can view attendance in their organization" ON public.class_attendance
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.classes c
      JOIN public.programs p ON c.program_id = p.id
      WHERE c.id = class_attendance.class_id
      AND p.organization_id IN (
        SELECT organization_id FROM public.user_roles 
        WHERE user_id = auth.uid() AND is_active = true
      )
    )
  );

CREATE POLICY "Instructors can manage attendance" ON public.class_attendance
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.classes c
      JOIN public.programs p ON c.program_id = p.id
      JOIN public.user_roles ur ON ur.organization_id = p.organization_id
      WHERE c.id = class_attendance.class_id
      AND ur.user_id = auth.uid()
      AND ur.role IN ('instructor', 'admin', 'super_admin')
      AND ur.is_active = true
    )
  );

-- Policies for knowledge base tables
CREATE POLICY "Users can view published pages" ON public.knowledge_base_pages
  FOR SELECT USING (
    is_published = true 
    OR organization_id IN (
      SELECT organization_id FROM public.user_roles 
      WHERE user_id = auth.uid() AND is_active = true
    )
  );

CREATE POLICY "Staff can manage knowledge base" ON public.knowledge_base_pages
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.user_roles 
      WHERE user_id = auth.uid() 
      AND organization_id = knowledge_base_pages.organization_id
      AND role IN ('staff', 'admin', 'super_admin')
      AND is_active = true
    )
  );

-- ============================================
-- STEP 13: Add triggers for updated_at
-- ============================================

-- Create or replace the update_updated_at function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers to new tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON public.leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON public.campaigns
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_knowledge_base_pages_updated_at BEFORE UPDATE ON public.knowledge_base_pages
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Migration Complete!
-- ============================================
-- Your database schema is now fully set up with:
-- ✅ All required tables
-- ✅ Proper foreign key relationships
-- ✅ Performance indexes
-- ✅ Row Level Security enabled
-- ✅ Basic RLS policies
-- ✅ Automatic updated_at triggers