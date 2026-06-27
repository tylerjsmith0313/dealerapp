-- Communication System Setup

-- 1. Integrations Table
CREATE TABLE IF NOT EXISTS public.user_integrations (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
    service_name text NOT NULL,
    is_active boolean DEFAULT false,
    encrypted_config jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(user_id, service_name)
);

-- 2. Communications Table
CREATE TABLE IF NOT EXISTS public.communications (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    contact_id uuid NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    channel text NOT NULL, -- 'EMAIL', 'SMS', 'WEB_CHAT'
    direction text NOT NULL, -- 'INBOUND', 'OUTBOUND'
    subject text,
    body text,
    metadata jsonb DEFAULT '{}'::jsonb,
    status text DEFAULT 'pending',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communications ENABLE ROW LEVEL SECURITY;

-- RLS Policies
DROP POLICY IF EXISTS "Users can manage their own integrations" ON public.user_integrations;
CREATE POLICY "Users can manage their own integrations" ON public.user_integrations
    FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can manage communications for their tenant" ON public.communications;
CREATE POLICY "Users can manage communications for their tenant" ON public.communications
    FOR ALL USING (
        tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
    );

-- Indexes
CREATE INDEX IF NOT EXISTS idx_communications_tenant_id ON public.communications(tenant_id);
CREATE INDEX IF NOT EXISTS idx_communications_contact_id ON public.communications(contact_id);
CREATE INDEX IF NOT EXISTS idx_communications_created_at ON public.communications(created_at);
