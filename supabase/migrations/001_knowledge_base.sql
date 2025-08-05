-- Knowledge Base Database Schema
-- Run this SQL in your Supabase SQL Editor

-- Enable Row Level Security
ALTER DATABASE postgres SET "app.jwt_secret" TO 'your-jwt-secret';

-- Create knowledge_base_pages table
CREATE TABLE IF NOT EXISTS knowledge_base_pages (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    content JSONB DEFAULT '{}',
    is_published BOOLEAN DEFAULT false,
    created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    tags TEXT[],
    category VARCHAR(100),
    meta_description TEXT,
    view_count INTEGER DEFAULT 0
);

-- Create knowledge_base_files table
CREATE TABLE IF NOT EXISTS knowledge_base_files (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size INTEGER NOT NULL,
    uploaded_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL,
    page_id UUID REFERENCES knowledge_base_pages(id) ON DELETE SET NULL,
    storage_path TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    alt_text TEXT,
    description TEXT
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_kb_pages_organization ON knowledge_base_pages(organization_id);
CREATE INDEX IF NOT EXISTS idx_kb_pages_slug ON knowledge_base_pages(slug);
CREATE INDEX IF NOT EXISTS idx_kb_pages_published ON knowledge_base_pages(is_published);
CREATE INDEX IF NOT EXISTS idx_kb_pages_category ON knowledge_base_pages(category);
CREATE INDEX IF NOT EXISTS idx_kb_pages_created_at ON knowledge_base_pages(created_at);

CREATE INDEX IF NOT EXISTS idx_kb_files_organization ON knowledge_base_files(organization_id);
CREATE INDEX IF NOT EXISTS idx_kb_files_page ON knowledge_base_files(page_id);
CREATE INDEX IF NOT EXISTS idx_kb_files_type ON knowledge_base_files(file_type);
CREATE INDEX IF NOT EXISTS idx_kb_files_created_at ON knowledge_base_files(created_at);

-- Enable Row Level Security (RLS)
ALTER TABLE knowledge_base_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_base_files ENABLE ROW LEVEL SECURITY;

-- RLS Policies for knowledge_base_pages
-- Users can view published pages from any organization
CREATE POLICY "Anyone can view published pages" ON knowledge_base_pages
    FOR SELECT USING (is_published = true);

-- Users can view all pages from their organization
CREATE POLICY "Users can view organization pages" ON knowledge_base_pages
    FOR SELECT USING (
        auth.uid() IS NOT NULL AND 
        organization_id = COALESCE(
            (auth.jwt() ->> 'organization_id')::uuid,
            auth.uid()
        )
    );

-- Users can create pages in their organization
CREATE POLICY "Users can create organization pages" ON knowledge_base_pages
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND 
        created_by = auth.uid() AND
        organization_id = COALESCE(
            (auth.jwt() ->> 'organization_id')::uuid,
            auth.uid()
        )
    );

-- Users can update pages they created in their organization
CREATE POLICY "Users can update their organization pages" ON knowledge_base_pages
    FOR UPDATE USING (
        auth.uid() IS NOT NULL AND 
        organization_id = COALESCE(
            (auth.jwt() ->> 'organization_id')::uuid,
            auth.uid()
        )
    );

-- Users can delete pages they created in their organization
CREATE POLICY "Users can delete their organization pages" ON knowledge_base_pages
    FOR DELETE USING (
        auth.uid() IS NOT NULL AND 
        organization_id = COALESCE(
            (auth.jwt() ->> 'organization_id')::uuid,
            auth.uid()
        )
    );

-- RLS Policies for knowledge_base_files
-- Users can view files from their organization
CREATE POLICY "Users can view organization files" ON knowledge_base_files
    FOR SELECT USING (
        auth.uid() IS NOT NULL AND 
        organization_id = COALESCE(
            (auth.jwt() ->> 'organization_id')::uuid,
            auth.uid()
        )
    );

-- Users can upload files to their organization
CREATE POLICY "Users can upload organization files" ON knowledge_base_files
    FOR INSERT WITH CHECK (
        auth.uid() IS NOT NULL AND 
        uploaded_by = auth.uid() AND
        organization_id = COALESCE(
            (auth.jwt() ->> 'organization_id')::uuid,
            auth.uid()
        )
    );

-- Users can delete files they uploaded in their organization
CREATE POLICY "Users can delete their organization files" ON knowledge_base_files
    FOR DELETE USING (
        auth.uid() IS NOT NULL AND 
        organization_id = COALESCE(
            (auth.jwt() ->> 'organization_id')::uuid,
            auth.uid()
        )
    );

-- Create storage bucket for uploads
INSERT INTO storage.buckets (id, name, public) 
VALUES ('uploads', 'uploads', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for uploads bucket
CREATE POLICY "Users can upload files" ON storage.objects
    FOR INSERT WITH CHECK (bucket_id = 'uploads' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can view files" ON storage.objects
    FOR SELECT USING (bucket_id = 'uploads');

CREATE POLICY "Users can delete their files" ON storage.objects
    FOR DELETE USING (bucket_id = 'uploads' AND auth.uid()::text = (storage.foldername(name))[2]);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_kb_pages_updated_at 
    BEFORE UPDATE ON knowledge_base_pages 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Function to increment view count
CREATE OR REPLACE FUNCTION increment_page_views(page_uuid UUID)
RETURNS void AS $$
BEGIN
    UPDATE knowledge_base_pages 
    SET view_count = view_count + 1 
    WHERE id = page_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON knowledge_base_pages TO authenticated;
GRANT ALL ON knowledge_base_files TO authenticated;
GRANT SELECT ON knowledge_base_pages TO anon;
GRANT EXECUTE ON FUNCTION increment_page_views TO authenticated, anon;
