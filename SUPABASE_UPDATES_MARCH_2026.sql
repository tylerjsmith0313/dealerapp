-- AGYNT OS: SUPABASE UPDATES (MARCH 2026)
-- This script enhances the database schema for Enterprise Intelligence and Fuzzy Search.

-- 1. Enable pg_trgm for fuzzy search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 2. Enhance enterprise_companies
ALTER TABLE public.enterprise_companies ADD COLUMN IF NOT EXISTS status text DEFAULT 'Active';
ALTER TABLE public.enterprise_companies ADD COLUMN IF NOT EXISTS industry text;
ALTER TABLE public.enterprise_companies ADD COLUMN IF NOT EXISTS logo_url text;

-- 3. Add enterprise_id to research_logs to support Enterprise Intelligence
ALTER TABLE public.research_logs ADD COLUMN IF NOT EXISTS enterprise_id uuid REFERENCES public.enterprise_companies(id) ON DELETE CASCADE;
ALTER TABLE public.research_logs ALTER COLUMN contact_id DROP NOT NULL;

-- 4. Add enterprise_id to opportunities for account-based selling
ALTER TABLE public.opportunities ADD COLUMN IF NOT EXISTS enterprise_id uuid REFERENCES public.enterprise_companies(id) ON DELETE SET NULL;

-- 5. Add fuzzy search index on enterprise_companies name
CREATE INDEX IF NOT EXISTS idx_enterprise_companies_name_trgm ON public.enterprise_companies USING gin (name gin_trgm_ops);

-- 6. Update RLS for research_logs
DROP POLICY IF EXISTS "Research log isolation" ON public.research_logs;
CREATE POLICY "Research log isolation" ON public.research_logs FOR ALL USING (
    (contact_id IN (SELECT id FROM public.contacts WHERE tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())))
    OR
    (enterprise_id IN (SELECT id FROM public.enterprise_companies WHERE tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())))
);

-- 7. Add RLS for enterprise_companies (Ensure it's enabled and has policies)
ALTER TABLE public.enterprise_companies ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enterprise isolation" ON public.enterprise_companies;
CREATE POLICY "Enterprise isolation" ON public.enterprise_companies FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
);
