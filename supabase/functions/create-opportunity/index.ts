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

interface CreateOpportunityPayload {
  tenant_id: string;
  contact_id?: string | null;
  title: string;
  product: string;
  amount: number;
  stage: string;
  priority: string;
  discount_type: string;
  discount_value: number;
  close_date?: string | null;
  next_step?: string | null;
  description?: string | null;
  created_by?: string | null;
}

(Deno as any).serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    if (req.method !== 'POST') {
      return jsonResponse(405, { error: 'Method not allowed' })
    }

    const body = await req.json();
    const payload: CreateOpportunityPayload = body.data || body.payload || body;

    if (!payload.tenant_id || !payload.title) {
      return jsonResponse(400, { error: 'tenant_id and title are required' })
    }

    const supabase = createClient(
      (Deno as any).env.get('SUPABASE_URL')!,
      (Deno as any).env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false } }
    );

    const insertData = {
      tenant_id: payload.tenant_id,
      contact_id: payload.contact_id ?? null,
      title: payload.title,
      product: payload.product ?? 'AgyntOS',
      amount: payload.amount ?? 0,
      stage: payload.stage ?? 'Discovery',
      priority: payload.priority ?? 'Medium',
      discount_type: payload.discount_type ?? 'none',
      discount_value: payload.discount_value ?? 0,
      close_date: payload.close_date ?? null,
      next_step: payload.next_step ?? null,
      description: payload.description ?? null,
      created_by: payload.created_by ?? null
    };

    const { data, error } = await supabase
      .from('opportunities')
      .insert([insertData])
      .select('*')
      .single();

    if (error) {
      console.error('Postgres Error:', error)
      return jsonResponse(400, { error: error.message })
    }

    return jsonResponse(201, { data })
  } catch (e: any) {
    console.error('Edge Runtime Failure:', e)
    return jsonResponse(500, { error: e.message || String(e) })
  }
});
