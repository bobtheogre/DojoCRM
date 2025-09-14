-- Add campaign tracking and enhanced lead source fields
ALTER TABLE leads ADD COLUMN IF NOT EXISTS source_details JSONB;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS campaign_id VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_source VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_medium VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_campaign VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_term VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS utm_content VARCHAR(255);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS referrer_url TEXT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS landing_page TEXT;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS ip_address VARCHAR(45);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS device_type VARCHAR(50);
ALTER TABLE leads ADD COLUMN IF NOT EXISTS browser VARCHAR(100);

-- Create campaigns table
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  source VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('awareness', 'conversion', 'retargeting', 'seasonal', 'event')),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed')),
  budget DECIMAL(10, 2),
  spent DECIMAL(10, 2) DEFAULT 0,
  start_date DATE NOT NULL,
  end_date DATE,
  target_metrics JSONB,
  actual_metrics JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id)
);

-- Create lead_source_metrics table for tracking performance
CREATE TABLE IF NOT EXISTS lead_source_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  source VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  total_leads INTEGER DEFAULT 0,
  converted_leads INTEGER DEFAULT 0,
  total_revenue DECIMAL(10, 2) DEFAULT 0,
  cost_per_lead DECIMAL(10, 2),
  conversion_rate DECIMAL(5, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(organization_id, source, date)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_leads_source ON leads(source);
CREATE INDEX IF NOT EXISTS idx_leads_campaign_id ON leads(campaign_id);
CREATE INDEX IF NOT EXISTS idx_leads_utm_source ON leads(utm_source);
CREATE INDEX IF NOT EXISTS idx_leads_utm_campaign ON leads(utm_campaign);
CREATE INDEX IF NOT EXISTS idx_campaigns_organization ON campaigns(organization_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
CREATE INDEX IF NOT EXISTS idx_campaigns_source ON campaigns(source);
CREATE INDEX IF NOT EXISTS idx_lead_source_metrics_org_source ON lead_source_metrics(organization_id, source);
CREATE INDEX IF NOT EXISTS idx_lead_source_metrics_date ON lead_source_metrics(date);

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON campaigns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();