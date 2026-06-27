-- Supabase Schema for Thorne Neural Network Leads
-- Run this in your Supabase SQL Editor

-- 1. Create the leads table
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id),
  name TEXT,
  company TEXT,
  email TEXT,
  phone TEXT,
  website TEXT,
  address TEXT,
  details TEXT,
  status TEXT DEFAULT 'NEW', -- NEW, ACCEPTED, REJECTED
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- 3. Create RLS Policies
CREATE POLICY "Users can view leads in their tenant" ON leads
  FOR SELECT USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

CREATE POLICY "Users can insert leads in their tenant" ON leads
  FOR INSERT WITH CHECK (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

CREATE POLICY "Users can update leads in their tenant" ON leads
  FOR UPDATE USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

-- 4. Create the accept_lead RPC function
CREATE OR REPLACE FUNCTION accept_lead(lead_id UUID, user_id UUID)
RETURNS JSON AS $$
DECLARE
  v_lead RECORD;
  v_contact_id UUID;
  v_tenant_id UUID;
  v_enterprise_id UUID;
  v_location_id UUID;
BEGIN
  -- 1. Get lead data
  SELECT * INTO v_lead FROM leads WHERE id = lead_id;
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Lead not found');
  END IF;

  -- 2. Get tenant_id from user_profile
  SELECT tenant_id INTO v_tenant_id FROM user_profiles WHERE id = user_id;

  -- 3. Find or create enterprise
  SELECT id INTO v_enterprise_id FROM enterprise_companies 
  WHERE tenant_id = v_tenant_id AND (name ILIKE v_lead.company OR v_lead.company ILIKE name)
  LIMIT 1;

  IF v_enterprise_id IS NULL AND v_lead.company IS NOT NULL THEN
    INSERT INTO enterprise_companies (tenant_id, name, website_url, status)
    VALUES (v_tenant_id, v_lead.company, v_lead.website, 'Active')
    RETURNING id INTO v_enterprise_id;
  END IF;

  -- 4. Find or create location
  SELECT id INTO v_location_id FROM locations
  WHERE tenant_id = v_tenant_id AND name = v_lead.company
  LIMIT 1;

  IF v_location_id IS NULL AND v_lead.company IS NOT NULL THEN
    INSERT INTO locations (tenant_id, name, website_url, phone, street_address)
    VALUES (v_tenant_id, v_lead.company, v_lead.website, v_lead.phone, v_lead.address)
    RETURNING id INTO v_location_id;

    -- Link location to enterprise
    IF v_enterprise_id IS NOT NULL THEN
      INSERT INTO enterprise_locations (tenant_id, enterprise_id, location_id)
      VALUES (v_tenant_id, v_enterprise_id, v_location_id)
      ON CONFLICT (enterprise_id, location_id) DO NOTHING;
    END IF;
  END IF;

  -- 5. Create contact
  INSERT INTO contacts (
    tenant_id,
    user_id,
    enterprise_id,
    location_id,
    organization_id,
    first_name,
    last_name,
    email,
    phone,
    company,
    status,
    website_url,
    street_address,
    created_at
  ) VALUES (
    v_tenant_id,
    user_id,
    v_enterprise_id,
    v_location_id,
    v_enterprise_id,
    split_part(v_lead.name, ' ', 1),
    COALESCE(split_part(v_lead.name, ' ', 2), 'Prospect'),
    v_lead.email,
    v_lead.phone,
    v_lead.company,
    'LEAD',
    v_lead.website,
    v_lead.address,
    NOW()
  ) RETURNING id INTO v_contact_id;

  -- 6. Update lead status
  UPDATE leads SET status = 'ACCEPTED', updated_at = NOW() WHERE id = lead_id;

  RETURN json_build_object('success', true, 'contact_id', v_contact_id);
END;
$$ LANGUAGE plpgsql;

-- 5. Create user_actions table for custom quick actions
CREATE TABLE IF NOT EXISTS user_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id),
  user_id UUID REFERENCES user_profiles(id),
  label TEXT NOT NULL,
  icon TEXT DEFAULT 'Zap',
  type TEXT DEFAULT 'automation', -- feature, automation, tool
  formula TEXT[], -- Array of steps
  feature_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE user_actions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own actions" ON user_actions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own actions" ON user_actions
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own actions" ON user_actions
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own actions" ON user_actions
  FOR DELETE USING (user_id = auth.uid());
