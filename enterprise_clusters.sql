-- THORNE NEURAL NETWORK: ENTERPRISE CLUSTER ARCHITECTURE
-- This script initializes the data structures for managing high-level Enterprise Clusters 
-- and their associated individual company nodes (Locations).

-- 1. ENTERPRISE CLUSTERS (Primary Parent Nodes)
CREATE TABLE IF NOT EXISTS public.enterprise_companies (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    name text NOT NULL,
    website_url text,
    phone text, -- Primary headquarters phone
    industry text,
    description text,
    logo_url text,
    status text DEFAULT 'Active', -- Active, Inactive, Pending
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Comments for neural integration
COMMENT ON TABLE public.enterprise_companies IS 'High-level Enterprise Clusters in the Thorne Neural Network.';

-- 2. GEOGRAPHIC NODES / LOCATIONS (Individual Entity Nodes)
-- This table houses the actual individual companies that belong to a cluster.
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
    lat numeric,
    lng numeric,
    industry text,
    details text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 3. CLUSTER MAPPING (Junction Table)
-- Resolves the many-to-many relationship between Clusters and Geographic Nodes.
CREATE TABLE IF NOT EXISTS public.enterprise_locations (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
    enterprise_id uuid REFERENCES public.enterprise_companies(id) ON DELETE CASCADE,
    location_id uuid REFERENCES public.locations(id) ON DELETE CASCADE,
    created_at timestamptz DEFAULT now(),
    UNIQUE(enterprise_id, location_id)
);

-- 4. IDENTITY NODE SYNC (Contacts)
-- Ensure the contacts table supports the Enterprise/Location hierarchy.
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='contacts' AND column_name='enterprise_id') THEN
        ALTER TABLE public.contacts ADD COLUMN enterprise_id uuid REFERENCES public.enterprise_companies(id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='contacts' AND column_name='location_id') THEN
        ALTER TABLE public.contacts ADD COLUMN location_id uuid REFERENCES public.locations(id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='contacts' AND column_name='organization_id') THEN
        ALTER TABLE public.contacts ADD COLUMN organization_id uuid; -- General fallback ID
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='contacts' AND column_name='linkedin_url') THEN
        ALTER TABLE public.contacts ADD COLUMN linkedin_url text;
    END IF;
END $$;

-- 5. ACCESS CONTROL (RLS)
ALTER TABLE public.enterprise_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enterprise_locations ENABLE ROW LEVEL SECURITY;

-- Policies for Enterprise Companies
CREATE POLICY "Tenant isolation for enterprise_companies" ON public.enterprise_companies
    FOR ALL USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

-- Policies for Locations
CREATE POLICY "Tenant isolation for locations" ON public.locations
    FOR ALL USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

-- Policies for Junction Table
CREATE POLICY "Tenant isolation for enterprise_locations" ON public.enterprise_locations
    FOR ALL USING (tenant_id = (SELECT tenant_id FROM user_profiles WHERE id = auth.uid()));

-- 6. AUTOMATION TRIGGERS (Neural Sync)
-- Automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_enterprise_modtime ON public.enterprise_companies;
CREATE TRIGGER update_enterprise_modtime BEFORE UPDATE ON public.enterprise_companies FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

DROP TRIGGER IF EXISTS update_location_modtime ON public.locations;
CREATE TRIGGER update_location_modtime BEFORE UPDATE ON public.locations FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
