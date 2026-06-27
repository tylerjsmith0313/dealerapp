// deno-lint-ignore-file no-explicit-any
// @ts-ignore
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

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

interface UpdateOpportunityPayload {
  id: string;
  tenant_id: string;
  title?: string;
  product?: string;
  amount?: number;
  stage?: string;
  priority?: string;
  discount_type?: string;
  discount_value?: number;
  close_date?: string | null;
  next_step?: string | null;
  description?: string | null;
}

(Deno as any).serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    if (req.method !== 'POST') {
      return jsonResponse(405, { error: 'Method not allowed' })
    }

    const body = await req.json();
    const payload: UpdateOpportunityPayload = body.data || body.payload || body;

    if (!payload.id || !payload.tenant_id) {
      return jsonResponse(400, { error: 'id and tenant_id are required' })
    }

    const supabase = createClient(
      (Deno as any).env.get('SUPABASE_URL')!,
      (Deno as any).env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false } }
    );

    const updateData: Record<string, any> = {};
    const fields = [
      'title', 'product', 'amount', 'stage', 'priority', 
      'discount_type', 'discount_value', 'close_date', 
      'next_step', 'description'
    ];

    fields.forEach(field => {
      if ((payload as any)[field] !== undefined) {
        updateData[field] = (payload as any)[field];
      }
    });

    const { data, error } = await supabase
      .from('opportunities')
      .update(updateData)
      .eq('id', payload.id)
      .eq('tenant_id', payload.tenant_id)
      .select('*')
      .single();

    if (error) {
      console.error('Postgres Error:', error)
      return jsonResponse(400, { error: error.message })
    }

    return jsonResponse(200, { data })
  } catch (e: any) {
    console.error('Edge Runtime Failure:', e)
    return jsonResponse(500, { error: e.message || String(e) })
  }
});
