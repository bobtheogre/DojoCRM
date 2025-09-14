-- Create missing enums
CREATE TYPE IF NOT EXISTS lead_status_type AS ENUM ('new', 'contacted', 'trial_scheduled', 'trial_attended', 'converted', 'lost');
CREATE TYPE IF NOT EXISTS payment_status_type AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE IF NOT EXISTS class_status_type AS ENUM ('scheduled', 'in_progress', 'completed', 'cancelled');
CREATE TYPE IF NOT EXISTS campaign_type AS ENUM ('awareness', 'conversion', 'retargeting', 'seasonal', 'event');
CREATE TYPE IF NOT EXISTS campaign_status AS ENUM ('active', 'paused', 'completed');

-- Create custom users extension table (extends auth.users)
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

-- Create leads table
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

-- Create campaigns table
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

-- Create lead_source_metrics table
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

-- Create class_attendance table
CREATE TABLE IF NOT EXISTS public.class_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  attended BOOLEAN NOT NULL DEFAULT false,
  checked_in_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create knowledge_base_pages table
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

-- Create knowledge_base_files table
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

-- Update classes table to add missing columns
ALTER TABLE public.classes
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS scheduled_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS duration INTEGER,
ADD COLUMN IF NOT EXISTS status class_status_type DEFAULT 'scheduled';

-- Update students table to add missing columns
ALTER TABLE public.students 
ADD COLUMN IF NOT EXISTS belt_rank VARCHAR(50) DEFAULT 'White Belt',
ADD COLUMN IF NOT EXISTS join_date VARCHAR(10);

-- Update payments table to use new enum
DO $$ 
BEGIN
  -- Check if the status column exists and is not already of the correct type
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'payments' 
    AND column_name = 'status'
    AND data_type != 'USER-DEFINED'
  ) THEN
    ALTER TABLE public.payments DROP COLUMN status CASCADE;
    ALTER TABLE public.payments ADD COLUMN status payment_status_type NOT NULL DEFAULT 'pending';
  ELSIF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'payments' 
    AND column_name = 'status'
  ) THEN
    ALTER TABLE public.payments ADD COLUMN status payment_status_type NOT NULL DEFAULT 'pending';
  END IF;
END $$;

-- Add missing columns to payments table
ALTER TABLE public.payments
ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50),
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS stripe_payment_intent_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS due_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES public.users(id) ON DELETE SET NULL;

-- Create indexes for better performance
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

-- Enable RLS on all new tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_source_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_base_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_base_files ENABLE ROW LEVEL SECURITY;