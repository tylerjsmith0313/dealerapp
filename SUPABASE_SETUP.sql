
-- AGYNT OS: CORE NEURAL BACKEND INITIALIZATION (v2.8)
-- Enhanced for Identity Mapping and Organization Association

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLES
CREATE TABLE IF NOT EXISTS public.tenants (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    name text NOT NULL,
    subdomain text UNIQUE,
    setup_completed boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id uuid REFERENCES public.tenants(id) ON DELETE SET NULL,
    first_name text,
    last_name text,
    email text,
    job_title text,
    company_name text,
    role text DEFAULT 'User' CHECK (role IN ('Admin', 'VP', 'Director', 'Manager', 'User', 'IT', 'Marketing')),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.contacts (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    organization_id uuid DEFAULT uuid_generate_v4(), -- Identity grouping key
    association_id uuid DEFAULT uuid_generate_v4(),  -- Secondary association key
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    first_name text NOT NULL,
    last_name text NOT NULL,
    email text,
    phone text,
    company text,
    job_title text,
    website_url text,
    linkedin_url text,
    twitter_handle text,
    instagram_handle text,
    street_address text,
    city text,
    state text,
    zip_code text,
    office_phone text,
    office_ext text,
    outreach_channels text[] DEFAULT '{}',
    outreach_budget integer DEFAULT 100,
    -- Persona Telemetry
    demeanor text CHECK (demeanor IN ('Analytical', 'Driver', 'Amiable', 'Expressive', 'Not set')),
    pace text CHECK (pace IN ('Slow', 'Moderate', 'Fast', 'Not set')),
    tags text[] DEFAULT '{}',
    -- Intelligence Logic
    executive_summary text,
    is_verified boolean DEFAULT false,
    has_decision_maker boolean DEFAULT false,
    spoke_to_decision_maker boolean DEFAULT false,
    conversation_response text,
    lead_type text DEFAULT 'CONTACT', -- 'ENTERPRISE', 'LOCATION', 'CONTACT'
    is_enterprise_lead boolean DEFAULT false,
    research_notes text,
    dynamic_segments jsonb DEFAULT '{}'::jsonb,
    -- Reliability Scoring
    node_integrity integer DEFAULT 0,
    risk_score integer DEFAULT 0,
    last_contacted_at timestamptz,
    status text DEFAULT 'New',
    added_date date DEFAULT CURRENT_DATE,
    created_by uuid REFERENCES auth.users(id),
    assigned_to_email text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.research_logs (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
    name text NOT NULL,
    type text DEFAULT 'Manual Entry',
    status text DEFAULT 'Verified',
    url text,
    details text,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.opportunities (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    contact_id uuid REFERENCES public.contacts(id) ON DELETE CASCADE,
    title text NOT NULL,
    product text DEFAULT 'AgyntOS',
    amount numeric DEFAULT 0,
    stage text DEFAULT 'Discovery',
    priority text DEFAULT 'Medium',
    discount_type text DEFAULT 'none' CHECK (discount_type IN ('none', 'percentage', 'fixed')),
    discount_value numeric DEFAULT 0,
    close_date date,
    next_step text,
    description text,
    created_at timestamptz DEFAULT now(),
    created_by uuid REFERENCES auth.users(id) DEFAULT auth.uid()
);

-- 3. PERFORMANCE INDEXES
CREATE INDEX IF NOT EXISTS idx_opportunities_tenant_id ON public.opportunities(tenant_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_tenant_stage ON public.opportunities(tenant_id, stage);
CREATE INDEX IF NOT EXISTS idx_opportunities_tenant_priority ON public.opportunities(tenant_id, priority);
CREATE INDEX IF NOT EXISTS idx_opportunities_close_date ON public.opportunities(close_date);
CREATE INDEX IF NOT EXISTS idx_opportunities_created_at ON public.opportunities(created_at);

-- 4. REAL-TIME PUBLICATION
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' 
        AND schemaname = 'public' 
        AND tablename = 'opportunities'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.opportunities;
    END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.system_signals (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    created_at timestamptz DEFAULT now(),
    sender_email text,
    target_tenant uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
    target_user_email text NOT NULL,
    signal_type text NOT NULL,
    payload jsonb DEFAULT '{}'::jsonb
);

-- 3. INTEGRITY LOGIC
CREATE OR REPLACE FUNCTION public.calculate_node_integrity()
RETURNS trigger AS $$
DECLARE
    score integer := 0;
    total_fields integer := 7;
BEGIN
    IF NEW.email IS NOT NULL AND NEW.email != '' THEN score := score + 1; END IF;
    IF NEW.phone IS NOT NULL AND NEW.phone != '' THEN score := score + 1; END IF;
    IF NEW.company IS NOT NULL AND NEW.company != '' THEN score := score + 1; END IF;
    IF NEW.job_title IS NOT NULL AND NEW.job_title != '' THEN score := score + 1; END IF;
    IF NEW.linkedin_url IS NOT NULL AND NEW.linkedin_url != '' THEN score := score + 1; END IF;
    IF NEW.demeanor IS NOT NULL AND NEW.demeanor != 'Not set' THEN score := score + 1; END IF;
    IF NEW.pace IS NOT NULL AND NEW.pace != 'Not set' THEN score := score + 1; END IF;
    
    NEW.node_integrity := ROUND((score::float / total_fields::float) * 100);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_calculate_integrity
    BEFORE INSERT OR UPDATE ON public.contacts
    FOR EACH ROW EXECUTE PROCEDURE public.calculate_node_integrity();

-- 4. REAL-TIME PUBLICATION
DO $$
BEGIN
    -- system_signals
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'system_signals') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.system_signals;
    END IF;
    
    -- contacts
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'contacts') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.contacts;
    END IF;
    
    -- research_logs
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'research_logs') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.research_logs;
    END IF;
END $$;

-- 5. RLS
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.research_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation" ON public.contacts FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
);

CREATE POLICY "Research log isolation" ON public.research_logs FOR ALL USING (
    contact_id IN (SELECT id FROM public.contacts WHERE tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid()))
);

-- 6. AGYNTSYNC SETUP
CREATE TABLE IF NOT EXISTS public.agyantsync_setup (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    industry text NOT NULL,
    goals text[] DEFAULT '{}',
    automations text[] DEFAULT '{}',
    is_completed boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(tenant_id)
);

ALTER TABLE public.agyantsync_setup ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenants can view their own setup" ON public.agyantsync_setup
    FOR SELECT USING (tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid()));

CREATE POLICY "Tenants can insert their own setup" ON public.agyantsync_setup
    FOR INSERT WITH CHECK (tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid()));

CREATE POLICY "Tenants can update their own setup" ON public.agyantsync_setup
    FOR UPDATE USING (tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid()));

-- 7. AGYNTSYNC NODES
CREATE TABLE IF NOT EXISTS public.agyantsync_nodes (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    type text NOT NULL, -- e.g., 'SIGNAL', 'KNOWLEDGE', 'SKILL', 'ENGINE'
    label text NOT NULL,
    description text,
    config jsonb DEFAULT '{}'::jsonb,
    position_x integer DEFAULT 0,
    position_y integer DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.agyantsync_nodes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenants can view their own nodes" ON public.agyantsync_nodes
    FOR SELECT USING (tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid()));

CREATE POLICY "Tenants can manage their own nodes" ON public.agyantsync_nodes
    FOR ALL USING (tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid()));

-- 8. AGYNTSYNC CONNECTIONS
CREATE TABLE IF NOT EXISTS public.agyantsync_connections (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    source_node_id uuid NOT NULL REFERENCES public.agyantsync_nodes(id) ON DELETE CASCADE,
    target_node_id uuid NOT NULL REFERENCES public.agyantsync_nodes(id) ON DELETE CASCADE,
    label text,
    created_at timestamptz DEFAULT now()
);

ALTER TABLE public.agyantsync_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenants can manage their own connections" ON public.agyantsync_connections
    FOR ALL USING (tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid()));

-- 9. ENTERPRISE & LOCATIONS (v2.9)
CREATE TABLE IF NOT EXISTS public.enterprise_companies (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    name text NOT NULL,
    website_url text,
    description text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.locations (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    name text NOT NULL,
    website_url text,
    phone text,
    street_address text,
    city text,
    state text,
    zip_code text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.enterprise_locations (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    enterprise_id uuid NOT NULL REFERENCES public.enterprise_companies(id) ON DELETE CASCADE,
    location_id uuid NOT NULL REFERENCES public.locations(id) ON DELETE CASCADE,
    created_at timestamptz DEFAULT now(),
    UNIQUE(enterprise_id, location_id)
);

-- Update contacts to reference location
ALTER TABLE public.contacts ADD COLUMN IF NOT EXISTS location_id uuid REFERENCES public.locations(id) ON DELETE SET NULL;
ALTER TABLE public.contacts ADD COLUMN IF NOT EXISTS enterprise_id uuid REFERENCES public.enterprise_companies(id) ON DELETE SET NULL;

-- 10. REAL-TIME PUBLICATION (Updated)
DO $$
BEGIN
    -- enterprise_companies
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'enterprise_companies') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.enterprise_companies;
    END IF;
    
    -- locations
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'locations') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.locations;
    END IF;
END $$;

-- 11. RLS (Updated)
ALTER TABLE public.enterprise_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enterprise_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Enterprise isolation" ON public.enterprise_companies FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
);

CREATE POLICY "Location isolation" ON public.locations FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
);

CREATE POLICY "Enterprise location isolation" ON public.enterprise_locations FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
);

-- 12. COMMUNICATIONS & RECEIVED EMAILS
CREATE TABLE IF NOT EXISTS public.communications (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    contact_id uuid REFERENCES public.contacts(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    channel text NOT NULL CHECK (channel IN ('EMAIL', 'SMS', 'CALL', 'WHATSAPP')),
    direction text NOT NULL CHECK (direction IN ('INBOUND', 'OUTBOUND')),
    subject text,
    body text,
    status text DEFAULT 'PENDING',
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.received_emails (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    sender text NOT NULL,
    recipient text NOT NULL,
    subject text,
    body_plain text,
    body_html text,
    timestamp timestamptz DEFAULT now(),
    metadata jsonb DEFAULT '{}'::jsonb
);

-- 13. REAL-TIME PUBLICATION (Final)
DO $$
BEGIN
    -- communications
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'communications') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.communications;
    END IF;
    
    -- received_emails
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'received_emails') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.received_emails;
    END IF;
END $$;

-- 14. RLS (Final)
ALTER TABLE public.communications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.received_emails ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Communications isolation" ON public.communications FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
);

CREATE POLICY "System can insert communications" ON public.communications FOR INSERT WITH CHECK (true);

-- Received emails are global for now or could be filtered by recipient domain
CREATE POLICY "Public read for received emails" ON public.received_emails FOR SELECT USING (true);
CREATE POLICY "System can insert received emails" ON public.received_emails FOR INSERT WITH CHECK (true);
