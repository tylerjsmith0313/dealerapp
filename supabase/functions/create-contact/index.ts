// deno-lint-ignore-file no-explicit-any
// @ts-ignore
import { createClient } from 'npm:@supabase/supabase-js@2.45.4'

// Fix for "Cannot find name 'Deno'" error in environments without Deno types pre-configured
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

    const supabase = createClient(
      (Deno as any).env.get('SUPABASE_URL')!,
      (Deno as any).env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { persistSession: false } }
    )

    // 1. Authenticate user and get tenant context
    const { data: { user }, error: authError } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''))
    if (authError || !user) return jsonResponse(401, { message: 'Unauthorized access' })

    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('tenant_id')
      .eq('id', user.id)
      .single()

    if (profileError || !profile?.tenant_id) {
      return jsonResponse(403, { message: 'User has no valid tenant association' })
    }

    const payload = await req.json()
    
    // Core Validation
    const first_name = (payload.first_name ?? '').trim()
    const last_name = (payload.last_name ?? '').trim()
    const email = (payload.email ?? '').trim().toLowerCase()

    if (!first_name || !last_name || !email) {
      return jsonResponse(400, { message: 'Required fields missing: first_name, last_name, and email.' })
    }

    const insertData = {
      first_name,
      last_name,
      email,
      phone: payload.phone ?? null,
      company: payload.company ?? null,
      job_title: payload.job_title ?? null,
      website_url: payload.website_url ?? null,
      linkedin_url: (payload.linkedin_url ?? payload.linkedin) ?? null,
      twitter_handle: payload.twitter_handle ?? null,
      instagram_handle: payload.instagram_handle ?? null,
      street_address: payload.street_address ?? null,
      city: payload.city ?? null,
      state: payload.state ?? null,
      zip_code: payload.zip_code ?? null,
      office_phone: payload.office_phone ?? null,
      office_ext: payload.office_ext ?? null,
      outreach_channels: Array.isArray(payload.outreach_channels) ? payload.outreach_channels : [],
      outreach_budget: payload.outreach_budget ?? 100,
      demeanor: payload.demeanor ?? 'Not set',
      pace: payload.pace ?? 'Not set',
      executive_summary: payload.executive_summary ?? null,
      research_notes: payload.research_notes ?? null,
      dynamic_segments: payload.dynamic_segments ?? {},
      status: payload.status ?? 'New',
      tenant_id: profile.tenant_id, // ENFORCE TENANT FROM JWT
      organization_id: payload.organization_id ?? undefined, 
      created_by: user.id, // ENFORCE CREATED_BY FROM JWT
      user_id: user.id,
      assigned_to_email: payload.assigned_to_email ?? null,
      added_date: payload.added_date ?? new Date().toISOString(),
      tags: Array.isArray(payload.tags) ? payload.tags : []
    };

    const { data, error } = await supabase
      .from('contacts')
      .insert([insertData])
      .select('*')
      .single()

    if (error) {
      console.error('DB Rejection Details:', error)
      return jsonResponse(400, { 
        message: 'Database rejection.', 
        code: error.code, 
        details: error.message 
      })
    }

    // Lead Conversion Logic (Enterprise & Locations)
    // Process enterprise/location logic for all contacts with company info
    if (data.company) {
      try {
        // 1. Try to find existing enterprise
        const { data: enterprises } = await supabase
          .from('enterprise_companies')
          .select('id, name')
          .eq('tenant_id', data.tenant_id)

        let matchedEnterprise = enterprises?.find(e => 
          data.company.toLowerCase().includes(e.name.toLowerCase()) || 
          e.name.toLowerCase().includes(data.company.toLowerCase())
        );

        // 2. Create enterprise if not found
        if (!matchedEnterprise) {
          const { data: newEnterprise, error: entError } = await supabase
            .from('enterprise_companies')
            .insert([{
              tenant_id: data.tenant_id,
              name: data.company,
              website_url: data.website_url,
              status: 'Active'
            }])
            .select('id, name')
            .single()
          
          if (!entError && newEnterprise) {
            matchedEnterprise = newEnterprise;
          }
        }

        if (matchedEnterprise) {
          // 3. Find or create location
          const { data: existingLocation } = await supabase
            .from('locations')
            .select('id')
            .eq('tenant_id', data.tenant_id)
            .eq('name', data.company)
            .maybeSingle()

          let locationId = existingLocation?.id;

          if (!locationId) {
            const { data: newLocation, error: locError } = await supabase
              .from('locations')
              .insert([{
                tenant_id: data.tenant_id,
                name: data.company,
                website_url: data.website_url,
                phone: data.phone,
                street_address: data.street_address,
                city: data.city,
                state: data.state,
                zip_code: data.zip_code
              }])
              .select('id')
              .single()
            
            if (!locError && newLocation) {
              locationId = newLocation.id;
              
              await supabase
                .from('enterprise_locations')
                .upsert([{
                  tenant_id: data.tenant_id,
                  enterprise_id: matchedEnterprise.id,
                  location_id: locationId
                }], { onConflict: 'enterprise_id,location_id' })
            }
          }

          // 4. Update contact with enterprise and location IDs
          if (locationId || matchedEnterprise.id) {
            await supabase
              .from('contacts')
              .update({ 
                location_id: locationId || undefined,
                enterprise_id: matchedEnterprise.id,
                organization_id: matchedEnterprise.id // Sync both fields
              })
              .eq('id', data.id)
          }
        }
      } catch (convErr) {
        console.error('Lead conversion logic failed:', convErr);
      }
    }

    return jsonResponse(201, { success: true, contactId: data.id })

  } catch (err: any) {
    console.error('Edge Runtime Crash:', err)
    return jsonResponse(500, { message: 'Edge Runtime Failure', details: err?.message })
  }
})