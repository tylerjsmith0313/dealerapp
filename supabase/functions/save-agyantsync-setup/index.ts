// deno-lint-ignore-file no-explicit-any
// @ts-ignore
import { createClient } from 'npm:@supabase/supabase-js@2.45.4'

declare const Deno: any;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

const SUPABASE_URL = (Deno as any).env.get('SUPABASE_URL') || '';
const SUPABASE_SERVICE_ROLE_KEY = (Deno as any).env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { 
    persistSession: false,
    autoRefreshToken: false
  },
});

(Deno as any).serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return jsonResponse(405, { message: 'Method not allowed' })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return jsonResponse(401, { message: 'Missing Authorization header' })

    // 1. Authenticate user
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(authHeader.replace('Bearer ', ''))
    if (authError || !user) return jsonResponse(401, { message: 'Unauthorized access' })

    // 2. Get tenant context
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .select('tenant_id')
      .eq('id', user.id)
      .single()

    if (profileError || !profile?.tenant_id) {
      return jsonResponse(403, { message: 'User has no valid tenant association' })
    }

    const payload = await req.json()
    const { industry, goals, automations } = payload

    if (!industry) {
      return jsonResponse(400, { message: 'Industry is required.' })
    }

    // 3. Upsert Setup
    const { error: setupError } = await supabaseAdmin
      .from('agyantsync_setup')
      .upsert({
        tenant_id: profile.tenant_id,
        industry,
        goals: Array.isArray(goals) ? goals : [],
        automations: Array.isArray(automations) ? automations : [],
        is_completed: true,
        updated_at: new Date().toISOString()
      }, { onConflict: 'tenant_id' })

    if (setupError) {
      console.error('Setup Save Error:', setupError)
      return jsonResponse(400, { message: 'Failed to save setup configuration.', details: setupError.message })
    }

    // 4. Optional: Initialize default nodes based on industry/goals
    // This logic can be expanded here to mirror the client-side node generation
    
    return jsonResponse(200, { success: true, message: 'AgyntSync setup completed successfully.' })

  } catch (err: any) {
    console.error('Edge Runtime Crash:', err)
    return jsonResponse(500, { message: 'Edge Runtime Failure', details: err?.message })
  }
})
