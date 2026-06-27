
-- AGYNT OS: PROSPECTING PRO FLOW (v1.0)
-- This script provides a high-integrity atomic function for lead ingestion.
-- It differentiates between enterprise and independent leads and follows the Thorne Neural Network lead flow.

-- 1. Create the locations table if missing (standardizing)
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

-- Ensure leads table has linkedin_url to prevent "record new has no field" errors if any triggers are mistakenly applied
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='leads' AND column_name='linkedin_url') THEN
        ALTER TABLE public.leads ADD COLUMN linkedin_url text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='contacts' AND column_name='linkedin_url') THEN
        ALTER TABLE public.contacts ADD COLUMN linkedin_url text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='enterprise_companies' AND column_name='phone') THEN
        ALTER TABLE public.enterprise_companies ADD COLUMN phone text;
    END IF;
END $$;

-- 2. Create the enterprise_companies table if missing
CREATE TABLE IF NOT EXISTS public.enterprise_companies (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    name text NOT NULL,
    website_url text,
    description text,
    industry text,
    logo_url text,
    status text DEFAULT 'Active',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 3. Junction table for Enterprise/Location relationship
CREATE TABLE IF NOT EXISTS public.enterprise_locations (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
    enterprise_id uuid REFERENCES public.enterprise_companies(id) ON DELETE CASCADE,
    location_id uuid REFERENCES public.locations(id) ON DELETE CASCADE,
    created_at timestamptz DEFAULT now(),
    UNIQUE(enterprise_id, location_id)
);

-- 4. ATOMIC INGESTION FUNCTION
CREATE OR REPLACE FUNCTION public.ingest_intelligent_prospect(
    p_tenant_id UUID,
    p_user_id UUID,
    p_lead_data JSONB,
    p_as_enterprise BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_enterprise_id UUID;
    v_location_id UUID;
    v_contact_id UUID;
    v_lead_id UUID;
    v_first_name TEXT;
    v_last_name TEXT;
    v_email TEXT;
    v_company TEXT;
    v_website TEXT;
    v_phone TEXT;
    v_address TEXT;
    v_industry TEXT;
    v_details TEXT;
    v_linkedin TEXT;
    v_lat NUMERIC;
    v_lng NUMERIC;
    v_is_verified BOOLEAN;
BEGIN
    -- 1. Extract data from JSONB
    v_company := p_lead_data->>'company';
    v_email := p_lead_data->>'email';
    v_phone := p_lead_data->>'phone';
    v_website := p_lead_data->>'website';
    v_address := p_lead_data->>'address';
    v_industry := p_lead_data->>'industry';
    v_details := p_lead_data->>'details';
    v_linkedin := COALESCE(p_lead_data->>'linkedin_url', p_lead_data->>'linkedin');
    v_lat := (p_lead_data->>'lat')::NUMERIC;
    v_lng := (p_lead_data->>'lng')::NUMERIC;
    v_is_verified := (p_lead_data->>'is_verified')::BOOLEAN;
    
    v_first_name := split_part(p_lead_data->>'name', ' ', 1);
    v_last_name := COALESCE(nullif(trim(substring(p_lead_data->>'name' from position(' ' in p_lead_data->>'name'))), ''), 'Prospect');

    -- Default email if missing
    IF v_email IS NULL OR v_email = '' THEN
        v_email := 'contact@' || lower(regexp_replace(v_company, '\s+', '', 'g')) || '.com';
    END IF;

    -- 2. CREATE ENTRY IN LEADS TABLE (Audit/Flow tracking)
    INSERT INTO public.leads (
        tenant_id,
        name,
        company,
        email,
        phone,
        website,
        address,
        details,
        linkedin_url,
        status,
        created_at
    ) VALUES (
        p_tenant_id,
        p_lead_data->>'name',
        v_company,
        v_email,
        v_phone,
        v_website,
        v_address,
        v_details,
        v_linkedin,
        'ACCEPTED',
        NOW()
    ) RETURNING id INTO v_lead_id;

    -- 3. HANDLE ENTERPRISE LOGIC
    IF p_as_enterprise THEN
        -- Check if enterprise exists (fuzzy match could be added here)
        SELECT id INTO v_enterprise_id FROM public.enterprise_companies 
        WHERE tenant_id = p_tenant_id AND name ILIKE v_company 
        LIMIT 1;

        IF v_enterprise_id IS NULL THEN
            INSERT INTO public.enterprise_companies (
                tenant_id, name, website_url, industry, status
            ) VALUES (
                p_tenant_id, v_company, v_website, v_industry, 'Active'
            ) RETURNING id INTO v_enterprise_id;
        END IF;
    END IF;

    -- 4. HANDLE LOCATION LOGIC
    SELECT id INTO v_location_id FROM public.locations
    WHERE tenant_id = p_tenant_id AND name = v_company AND (city = (p_lead_data->>'city') OR p_lead_data->>'city' IS NULL) -- More specific check if city exists
    LIMIT 1;

    -- If no exact match (simplified for now), just check name
    IF v_location_id IS NULL THEN
        SELECT id INTO v_location_id FROM public.locations
        WHERE tenant_id = p_tenant_id AND name = v_company
        LIMIT 1;
    END IF;

    IF v_location_id IS NULL THEN
        INSERT INTO public.locations (
            tenant_id, name, website_url, phone, street_address, lat, lng, industry, details
        ) VALUES (
            p_tenant_id, v_company, v_website, v_phone, v_address, v_lat, v_lng, v_industry, v_details
        ) RETURNING id INTO v_location_id;

        -- Link to Enterprise if applicable
        IF v_enterprise_id IS NOT NULL THEN
            INSERT INTO public.enterprise_locations (tenant_id, enterprise_id, location_id)
            VALUES (p_tenant_id, v_enterprise_id, v_location_id)
            ON CONFLICT (enterprise_id, location_id) DO NOTHING;
        END IF;
    END IF;

    -- 5. CREATE THE CONTACT (Final Node)
    INSERT INTO public.contacts (
        tenant_id,
        user_id,
        first_name,
        last_name,
        email,
        phone,
        company,
        job_title,
        website_url,
        linkedin_url,
        street_address,
        is_verified,
        status,
        enterprise_id, -- Some versions of contacts table might have this
        organization_id, -- Identity key
        lead_type
    ) VALUES (
        p_tenant_id,
        p_user_id,
        v_first_name,
        v_last_name,
        v_email,
        v_phone,
        v_company,
        v_industry,
        v_website,
        v_linkedin,
        v_address,
        v_is_verified,
        'Lead',
        v_enterprise_id,
        v_enterprise_id, -- Sync organization to enterprise if it exists
        CASE WHEN v_enterprise_id IS NOT NULL THEN 'ENTERPRISE' ELSE 'LOCATION' END
    ) RETURNING id INTO v_contact_id;

    RETURN jsonb_build_object(
        'success', TRUE,
        'contact_id', v_contact_id,
        'enterprise_id', v_enterprise_id,
        'location_id', v_location_id,
        'lead_id', v_lead_id
    );
EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object(
        'success', FALSE,
        'error', SQLERRM
    );
END;
$$;
