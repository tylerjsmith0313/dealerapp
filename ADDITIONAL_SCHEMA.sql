-- AGYNT OS: ADDITIONAL TABLES (v2.9.1)
-- Missing tables from core schema initialization

-- 1. TENANT TRAINING DATA
CREATE TABLE IF NOT EXISTS public.tenant_training_data (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    business_description text,
    business_goals text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(tenant_id)
);

-- 2. TRAINING RESOURCES
CREATE TABLE IF NOT EXISTS public.training_resources (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    name text NOT NULL,
    type text NOT NULL CHECK (type IN ('file', 'link')),
    url text,
    content text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 3. PRODUCT OFFERINGS
CREATE TABLE IF NOT EXISTS public.product_offerings (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    name text NOT NULL,
    description text,
    price numeric DEFAULT 0,
    features text[] DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 4. AI COMMANDS (v2.9.2)
CREATE TABLE IF NOT EXISTS public.ai_commands (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    command_name text NOT NULL,
    prompt_variation text NOT NULL,
    tool_called text,
    outcome_success boolean DEFAULT true,
    user_feedback text,
    created_at timestamptz DEFAULT now()
);

-- 5. RLS (Additional)
ALTER TABLE public.tenant_training_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_offerings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_commands ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Training data isolation" ON public.tenant_training_data FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
);

CREATE POLICY "Training resource isolation" ON public.training_resources FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
);

CREATE POLICY "Product offering isolation" ON public.product_offerings FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
);

CREATE POLICY "AI command isolation" ON public.ai_commands FOR ALL USING (
    tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
);

-- 6. REAL-TIME PUBLICATION (Additional)
DO $$
BEGIN
    -- tenant_training_data
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'tenant_training_data') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.tenant_training_data;
    END IF;
    
    -- training_resources
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'training_resources') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.training_resources;
    END IF;
    
    -- product_offerings
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'product_offerings') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.product_offerings;
    END IF;
    
    -- ai_commands
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'ai_commands') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.ai_commands;
    END IF;
END $$;
