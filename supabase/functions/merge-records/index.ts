import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { sourceId, targetId, tenantId } = await req.json()

    if (!sourceId || !targetId || !tenantId) {
      throw new Error('Missing required parameters: sourceId, targetId, tenantId')
    }

    // 1. Update communications
    const { error: commError } = await supabaseClient
      .from('communications')
      .update({ contact_id: targetId })
      .eq('contact_id', sourceId)
      .eq('tenant_id', tenantId)

    if (commError) throw commError

    // 2. Update opportunities
    const { error: oppError } = await supabaseClient
      .from('opportunities')
      .update({ contact_id: targetId })
      .eq('contact_id', sourceId)
      .eq('tenant_id', tenantId)

    if (oppError) throw oppError

    // 3. Update research_logs
    const { error: resError } = await supabaseClient
      .from('research_logs')
      .update({ contact_id: targetId })
      .eq('contact_id', sourceId)

    if (resError) throw resError

    // 4. Delete source contact
    const { error: delError } = await supabaseClient
      .from('contacts')
      .delete()
      .eq('id', sourceId)
      .eq('tenant_id', tenantId)

    if (delError) throw delError

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
