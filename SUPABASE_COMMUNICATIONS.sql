-- AgyntSync: Communications & Postmark Integration Schema

-- 1. Communications Table
-- This table stores all inbound and outbound communications (Email, SMS, etc.)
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
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 2. Received Emails Table (Global Inbox)
-- This table stores raw inbound emails before they are matched to a tenant/contact
CREATE TABLE IF NOT EXISTS public.received_emails (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    sender text NOT NULL,
    recipient text NOT NULL,
    subject text,
    body_plain text,
    body_html text,
    timestamp timestamptz DEFAULT now(),
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now()
);

-- 3. User Integrations Table
-- Stores configuration for third-party services like Postmark, Twilio, etc.
CREATE TABLE IF NOT EXISTS public.user_integrations (
    id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
    service_name text NOT NULL, -- e.g., 'POSTMARK', 'TWILIO'
    is_active boolean DEFAULT false,
    config jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    UNIQUE(user_id, service_name)
);

-- 4. Enable RLS
ALTER TABLE public.communications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.received_emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_integrations ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
-- Communications: Isolated by tenant
CREATE POLICY "Tenant isolation for communications" ON public.communications 
    FOR ALL USING (
        tenant_id IN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid())
    );

-- Received Emails: System can insert, users can view if they are admin
CREATE POLICY "System can insert received emails" ON public.received_emails 
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all received emails" ON public.received_emails 
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role = 'Admin')
    );

-- User Integrations: Isolated by user
CREATE POLICY "Users can manage their own integrations" ON public.user_integrations 
    FOR ALL USING (auth.uid() = user_id);

-- 6. Real-time Publication
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'communications') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.communications;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'received_emails') THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE public.received_emails;
    END IF;
END $$;

-- 7. Indexes
CREATE INDEX IF NOT EXISTS idx_communications_tenant_id ON public.communications(tenant_id);
CREATE INDEX IF NOT EXISTS idx_communications_contact_id ON public.communications(contact_id);
CREATE INDEX IF NOT EXISTS idx_communications_status ON public.communications(status);
CREATE INDEX IF NOT EXISTS idx_received_emails_sender ON public.received_emails(sender);
