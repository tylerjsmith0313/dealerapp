-- AgyntSync: Mailgun Communication Integration Script
-- Run this in your Supabase SQL Editor to make sure you have the required setups

-- Ensure user_integrations table supports 'mailgun' as a lowercase service_name configuration.
-- Mailgun uses 'apiKey', 'domain', 'region', 'fromEmail' attributes in the secure JSON config.

-- 1. Optional test query to inspect existing integrations
-- SELECT * FROM public.user_integrations WHERE service_name = 'mailgun';

-- 2. Clean utility to clear all mailgun config if you want to start fresh (Run selectively)
-- DELETE FROM public.user_integrations WHERE service_name = 'mailgun';

-- 3. The generic row isolation policies we have in place automatically protect any configuration 
-- added with service_name = 'mailgun'.
-- Feel free to insert/manage configs directly from the AgyntSync settings panel or programmatically here:
-- INSERT INTO public.user_integrations (user_id, tenant_id, service_name, is_active, encrypted_config)
-- VALUES (
--   'your-user-uuid', 
--   'your-tenant-uuid', 
--   'mailgun', 
--   true, 
--   '{"apiKey": "your-mg-api-key", "domain": "mg.yourdomain.com", "region": "US", "fromEmail": "sender@yourdomain.com"}'::jsonb
-- ) ON CONFLICT (user_id, service_name) DO UPDATE 
-- SET is_active = EXCLUDED.is_active, encrypted_config = EXCLUDED.encrypted_config, updated_at = now();
