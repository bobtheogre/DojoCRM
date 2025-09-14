-- ============================================
-- Student Portal Database Migration
-- ============================================
-- This migration adds tables for:
-- 1. School branding and subdomain configuration
-- 2. Messaging system
-- 3. Event registration and payments
-- 4. Subscription management
-- 5. Parent-student relationships
-- ============================================

-- ============================================
-- STEP 1: Create enums for new features
-- ============================================
DO $$ 
BEGIN
    -- Message status enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'message_status') THEN
        CREATE TYPE message_status AS ENUM ('unread', 'read', 'archived');
    END IF;
    
    -- Message priority enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'message_priority') THEN
        CREATE TYPE message_priority AS ENUM ('low', 'normal', 'high', 'urgent');
    END IF;
    
    -- Subscription status enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'subscription_status') THEN
        CREATE TYPE subscription_status AS ENUM ('active', 'paused', 'cancelled', 'expired', 'pending');
    END IF;
    
    -- Subscription billing cycle enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'billing_cycle') THEN
        CREATE TYPE billing_cycle AS ENUM ('weekly', 'biweekly', 'monthly', 'quarterly', 'semi_annual', 'annual');
    END IF;
    
    -- Event type enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'event_type') THEN
        CREATE TYPE event_type AS ENUM ('tournament', 'seminar', 'grading', 'camp', 'workshop', 'social', 'fundraiser', 'other');
    END IF;
    
    -- Registration status enum
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'registration_status') THEN
        CREATE TYPE registration_status AS ENUM ('pending', 'confirmed', 'waitlisted', 'cancelled', 'attended', 'no_show');
    END IF;
END $$;

-- ============================================
-- STEP 2: School Branding & Portal Configuration
-- ============================================
CREATE TABLE IF NOT EXISTS public.school_portal_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    subdomain VARCHAR(100) NOT NULL UNIQUE,
    custom_domain VARCHAR(255),
    
    -- Branding
    school_name VARCHAR(255) NOT NULL,
    logo_url TEXT,
    favicon_url TEXT,
    banner_image_url TEXT,
    primary_color VARCHAR(7) DEFAULT '#3B82F6',
    secondary_color VARCHAR(7) DEFAULT '#1E40AF',
    accent_color VARCHAR(7) DEFAULT '#F59E0B',
    
    -- Contact Information
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    support_email VARCHAR(255),
    
    -- Portal Features
    enable_messaging BOOLEAN DEFAULT true,
    enable_events BOOLEAN DEFAULT true,
    enable_payments BOOLEAN DEFAULT true,
    enable_schedules BOOLEAN DEFAULT true,
    enable_announcements BOOLEAN DEFAULT true,
    enable_documents BOOLEAN DEFAULT true,
    
    -- Custom Content
    welcome_message TEXT,
    terms_of_service TEXT,
    privacy_policy TEXT,
    
    -- Social Media
    facebook_url TEXT,
    instagram_url TEXT,
    twitter_url TEXT,
    youtube_url TEXT,
    
    -- SEO
    meta_title VARCHAR(255),
    meta_description TEXT,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- STEP 3: Parent-Student Relationships
-- ============================================
CREATE TABLE IF NOT EXISTS public.parent_students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    relationship VARCHAR(50) NOT NULL, -- mother, father, guardian, etc.
    is_primary_contact BOOLEAN DEFAULT false,
    can_make_payments BOOLEAN DEFAULT true,
    can_view_progress BOOLEAN DEFAULT true,
    can_message_instructors BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(parent_id, student_id)
);

-- ============================================
-- STEP 4: Messaging System
-- ============================================
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    subject VARCHAR(255),
    is_group_conversation BOOLEAN DEFAULT false,
    created_by UUID NOT NULL REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.conversation_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    last_read_at TIMESTAMPTZ,
    is_muted BOOLEAN DEFAULT false,
    notification_enabled BOOLEAN DEFAULT true,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    left_at TIMESTAMPTZ,
    UNIQUE(conversation_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES auth.users(id),
    content TEXT NOT NULL,
    status message_status DEFAULT 'unread',
    priority message_priority DEFAULT 'normal',
    
    -- Attachments
    has_attachments BOOLEAN DEFAULT false,
    attachments JSONB, -- Array of {url, filename, size, type}
    
    -- Reply threading
    reply_to_id UUID REFERENCES public.messages(id),
    
    -- Metadata
    edited_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    is_announcement BOOLEAN DEFAULT false,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.message_reads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(message_id, user_id)
);

-- ============================================
-- STEP 5: Enhanced Events System
-- ============================================
CREATE TABLE IF NOT EXISTS public.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    location_id UUID REFERENCES public.locations(id),
    
    -- Event Details
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type event_type NOT NULL,
    
    -- Schedule
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    registration_opens TIMESTAMPTZ,
    registration_closes TIMESTAMPTZ,
    
    -- Capacity
    max_participants INTEGER,
    current_participants INTEGER DEFAULT 0,
    waitlist_enabled BOOLEAN DEFAULT false,
    
    -- Pricing
    is_free BOOLEAN DEFAULT false,
    member_price DECIMAL(10, 2),
    non_member_price DECIMAL(10, 2),
    early_bird_price DECIMAL(10, 2),
    early_bird_deadline TIMESTAMPTZ,
    family_discount_percentage DECIMAL(5, 2),
    
    -- Requirements
    min_age INTEGER,
    max_age INTEGER,
    min_belt_rank VARCHAR(50),
    required_equipment TEXT[],
    
    -- Display
    is_public BOOLEAN DEFAULT true,
    featured BOOLEAN DEFAULT false,
    image_url TEXT,
    
    -- Metadata
    tags TEXT[],
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    registered_by UUID NOT NULL REFERENCES auth.users(id),
    
    status registration_status DEFAULT 'pending',
    
    -- Payment
    payment_id UUID REFERENCES public.payments(id),
    amount_paid DECIMAL(10, 2),
    discount_applied DECIMAL(10, 2),
    
    -- Details
    notes TEXT,
    dietary_requirements TEXT,
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    
    -- Attendance
    checked_in_at TIMESTAMPTZ,
    checked_out_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(event_id, student_id)
);

-- ============================================
-- STEP 6: Subscription Management
-- ============================================
CREATE TABLE IF NOT EXISTS public.subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    
    -- Plan Details
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Billing
    billing_cycle billing_cycle NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    setup_fee DECIMAL(10, 2) DEFAULT 0,
    
    -- Features
    classes_per_week INTEGER,
    unlimited_classes BOOLEAN DEFAULT false,
    programs_included UUID[], -- Array of program IDs
    
    -- Discounts
    family_discount_enabled BOOLEAN DEFAULT false,
    family_discount_percentage DECIMAL(5, 2),
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    is_public BOOLEAN DEFAULT true,
    
    -- Stripe Integration
    stripe_product_id VARCHAR(255),
    stripe_price_id VARCHAR(255),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID NOT NULL REFERENCES public.subscription_plans(id),
    student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
    
    status subscription_status NOT NULL DEFAULT 'pending',
    
    -- Billing
    current_period_start TIMESTAMPTZ NOT NULL,
    current_period_end TIMESTAMPTZ NOT NULL,
    next_billing_date TIMESTAMPTZ,
    
    -- Payment Method
    payment_method_id VARCHAR(255), -- Stripe payment method
    last_payment_id UUID REFERENCES public.payments(id),
    
    -- History
    activated_at TIMESTAMPTZ,
    paused_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    
    -- Stripe Integration
    stripe_subscription_id VARCHAR(255),
    stripe_customer_id VARCHAR(255),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subscription_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id UUID NOT NULL REFERENCES public.subscriptions(id) ON DELETE CASCADE,
    class_id UUID NOT NULL REFERENCES public.classes(id),
    attended_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    -- Track usage within billing period
    billing_period_start TIMESTAMPTZ NOT NULL,
    billing_period_end TIMESTAMPTZ NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- STEP 7: Announcements & Notifications
-- ============================================
CREATE TABLE IF NOT EXISTS public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    
    -- Targeting
    target_audience TEXT[], -- ['all', 'students', 'parents', 'instructors', specific program IDs]
    
    -- Display
    priority message_priority DEFAULT 'normal',
    is_pinned BOOLEAN DEFAULT false,
    display_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    display_until TIMESTAMPTZ,
    
    -- Tracking
    created_by UUID NOT NULL REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.announcement_reads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    announcement_id UUID NOT NULL REFERENCES public.announcements(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(announcement_id, user_id)
);

-- ============================================
-- STEP 8: Document Sharing
-- ============================================
CREATE TABLE IF NOT EXISTS public.portal_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    
    -- Document Details
    title VARCHAR(255) NOT NULL,
    description TEXT,
    file_url TEXT NOT NULL,
    file_type VARCHAR(50),
    file_size INTEGER,
    
    -- Categorization
    category VARCHAR(100), -- 'forms', 'policies', 'schedules', 'resources', etc.
    tags TEXT[],
    
    -- Access Control
    is_public BOOLEAN DEFAULT false,
    required_for_enrollment BOOLEAN DEFAULT false,
    target_audience TEXT[], -- Same as announcements
    
    -- Metadata
    uploaded_by UUID NOT NULL REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- STEP 9: Create indexes for performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_school_portal_subdomain ON public.school_portal_settings(subdomain);
CREATE INDEX IF NOT EXISTS idx_parent_students_parent ON public.parent_students(parent_id);
CREATE INDEX IF NOT EXISTS idx_parent_students_student ON public.parent_students(student_id);
CREATE INDEX IF NOT EXISTS idx_conversations_org ON public.conversations(organization_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON public.messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_message_reads_user ON public.message_reads(user_id);
CREATE INDEX IF NOT EXISTS idx_events_org ON public.events(organization_id);
CREATE INDEX IF NOT EXISTS idx_events_dates ON public.events(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_event_registrations_event ON public.event_registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_event_registrations_student ON public.event_registrations(student_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_student ON public.subscriptions(student_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON public.subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_announcements_org ON public.announcements(organization_id);
CREATE INDEX IF NOT EXISTS idx_announcements_display ON public.announcements(display_from, display_until);

-- ============================================
-- STEP 10: Enable RLS on new tables
-- ============================================
ALTER TABLE public.school_portal_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parent_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscription_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcement_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_documents ENABLE ROW LEVEL SECURITY;

-- ============================================
-- STEP 11: Create RLS policies
-- ============================================

-- School Portal Settings - viewable by organization members
CREATE POLICY "Organization members can view portal settings" ON public.school_portal_settings
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM public.user_roles 
            WHERE user_id = auth.uid() AND is_active = true
        )
    );

CREATE POLICY "Admins can manage portal settings" ON public.school_portal_settings
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.user_roles 
            WHERE user_id = auth.uid() 
            AND organization_id = school_portal_settings.organization_id
            AND role IN ('admin', 'super_admin')
            AND is_active = true
        )
    );

-- Parent-Student relationships
CREATE POLICY "Parents can view their relationships" ON public.parent_students
    FOR SELECT USING (parent_id = auth.uid());

CREATE POLICY "Admins can manage parent relationships" ON public.parent_students
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.students s
            JOIN public.user_roles ur ON ur.organization_id = s.organization_id
            WHERE s.id = parent_students.student_id
            AND ur.user_id = auth.uid()
            AND ur.role IN ('admin', 'super_admin')
            AND ur.is_active = true
        )
    );

-- Conversations - participants can view
CREATE POLICY "Conversation participants can view" ON public.conversations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.conversation_participants
            WHERE conversation_id = conversations.id
            AND user_id = auth.uid()
        )
    );

-- Messages - conversation participants can view and create
CREATE POLICY "Participants can view messages" ON public.messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.conversation_participants
            WHERE conversation_id = messages.conversation_id
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Participants can send messages" ON public.messages
    FOR INSERT WITH CHECK (
        sender_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM public.conversation_participants
            WHERE conversation_id = messages.conversation_id
            AND user_id = auth.uid()
        )
    );

-- Events - public events or organization members
CREATE POLICY "View public events or organization events" ON public.events
    FOR SELECT USING (
        is_public = true OR
        organization_id IN (
            SELECT organization_id FROM public.user_roles 
            WHERE user_id = auth.uid() AND is_active = true
        )
    );

-- Subscriptions - students and parents can view their own
CREATE POLICY "Students can view their subscriptions" ON public.subscriptions
    FOR SELECT USING (
        student_id IN (
            SELECT id FROM public.students WHERE user_id = auth.uid()
            UNION
            SELECT student_id FROM public.parent_students WHERE parent_id = auth.uid()
        )
    );

-- Announcements - viewable by target audience
CREATE POLICY "View announcements for your role" ON public.announcements
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM public.user_roles 
            WHERE user_id = auth.uid() AND is_active = true
        )
    );

-- ============================================
-- STEP 12: Add triggers for updated_at
-- ============================================
CREATE TRIGGER update_school_portal_settings_updated_at BEFORE UPDATE ON public.school_portal_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON public.conversations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON public.events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_event_registrations_updated_at BEFORE UPDATE ON public.event_registrations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscription_plans_updated_at BEFORE UPDATE ON public.subscription_plans
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON public.subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_announcements_updated_at BEFORE UPDATE ON public.announcements
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_portal_documents_updated_at BEFORE UPDATE ON public.portal_documents
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Student Portal Migration Complete!
-- ============================================
-- ✅ School branding and subdomain configuration
-- ✅ Parent-student relationship management
-- ✅ Messaging system with conversations
-- ✅ Enhanced event management with registration
-- ✅ Subscription plans and billing
-- ✅ Announcements and notifications
-- ✅ Document sharing system
-- ✅ Row Level Security policies
-- ✅ Performance indexes