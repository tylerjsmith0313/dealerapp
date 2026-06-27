
-- AGYNTSYNC SETUP: DATABASE SCHEMA
-- This script initializes the tables required for the AgyntSync setup process.

-- 1. Setup Configuration Table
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

-- 2. Neural Nodes Table (For the Automation Architecture)
CREATE TABLE IF NOT EXISTS public.agyantsync_nodes (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    type text NOT NULL, -- 'SIGNAL', 'KNOWLEDGE', 'SKILL', 'ENGINE'
    label text NOT NULL,
    description text,
    config jsonb DEFAULT '{}'::jsonb,
    position_x integer DEFAULT 0,
    position_y integer DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 3. Node Connections Table
CREATE TABLE IF NOT EXISTS public.agyantsync_connections (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    source_node_id uuid NOT NULL REFERENCES public.agyantsync_nodes(id) ON DELETE CASCADE,
    target_node_id uuid NOT NULL REFERENCES public.agyantsync_nodes(id) ON DELETE CASCADE,
    created_at timestamptz DEFAULT now()
);

-- 4. Row Level Security (RLS)
ALTER TABLE public.agyantsync_setup ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agyantsync_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agyantsync_connections ENABLE ROW LEVEL SECURITY;

-- 5. Policies
-- Setup Policies
CREATE POLICY "Users can manage their tenant's setup" ON public.agyantsync_setup
    FOR ALL USING (tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid()));

-- Nodes Policies
CREATE POLICY "Users can manage their tenant's nodes" ON public.agyantsync_nodes
    FOR ALL USING (tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid()));

-- Connections Policies
CREATE POLICY "Users can manage their tenant's connections" ON public.agyantsync_connections
    FOR ALL USING (tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid()));
