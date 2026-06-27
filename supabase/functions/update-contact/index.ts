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

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s\-()]{7,20}$/;
const URL_RE = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/;

(Deno as any).serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return jsonResponse(405, { message: 'Method not allowed' })

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return jsonResponse(401, { message: 'Missing Authorization header' })

    // Use ANON key to enforce RLS
    const supabase = createClient(
      (Deno as any).env.get('SUPABASE_URL')!,
      (Deno as any).env.get('SUPABASE_ANON_KEY')!,
      {
        global: {
          headers: { Authorization: authHeader },
        },
        auth: { persistSession: false }
      }
    )

    // Optional: Get user to extract tenant_id if needed for manual enforcement
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) return jsonResponse(401, { message: 'Unauthorized access' })

    const body = await req.json()
    const id = (body.id ?? '').trim()
    
    if (!id || !UUID_RE.test(id)) {
      return jsonResponse(400, { message: 'A valid UUID "id" is required' })
    }

    const updatesRaw = body.data ?? body.payload ?? {}
    if (typeof updatesRaw !== 'object' || Object.keys(updatesRaw).length === 0) {
      return jsonResponse(400, { message: 'A non-empty "data" object is required' })
    }

    // 3. Whitelist, Normalize, and Validate
    const allowed = new Set([
      'first_name', 'last_name', 'email', 'phone', 'company', 'job_title', 
      'website_url', 'linkedin_url', 'twitter_handle', 'instagram_handle',
      'street_address', 'city', 'state', 'zip_code', 'office_phone', 'office_ext',
      'outreach_channels', 'outreach_budget',
      'demeanor', 'pace', 'tags', 
      'executive_summary', 'research_notes', 'dynamic_segments',
      'status', 'added_date', 'assigned_to_email'
    ])

    const updates: Record<string, any> = {}
    for (const [k, v] of Object.entries(updatesRaw)) {
      if (!allowed.has(k)) continue
      
      let val = v
      
      // Generic string length limit
      if (typeof val === 'string') {
        const strVal = val.trim()
        if (strVal.length > 5000) return jsonResponse(400, { message: `Field ${k} exceeds 5,000 character limit` })
        
        // Email validation
        if (k === 'email' && strVal) {
          if (!EMAIL_RE.test(strVal)) return jsonResponse(400, { message: 'Invalid email format' })
          val = strVal.toLowerCase()
        }
        // Phone validation
        else if ((k === 'phone' || k === 'office_phone') && strVal) {
          if (!PHONE_RE.test(strVal)) return jsonResponse(400, { message: `Invalid ${k} format` })
          val = strVal
        }
        // URL validation
        else if (['website_url', 'linkedin_url', 'twitter_handle', 'instagram_handle'].includes(k) && strVal) {
          if (!URL_RE.test(strVal) && !strVal.startsWith('@')) {
            if (!URL_RE.test(strVal)) return jsonResponse(400, { message: `Invalid URL format for ${k}` })
          }
          val = strVal
        }
        // Zip code guard
        else if (k === 'zip_code' && strVal) {
          if (strVal.length > 12) return jsonResponse(400, { message: 'Zip code too long' })
          val = strVal
        }
        else {
          val = strVal
        }
      }

      // Outreach budget validation
      if (k === 'outreach_budget') {
        const num = parseInt(val as any)
        if (isNaN(num) || num < 0 || num > 10000000) {
          return jsonResponse(400, { message: 'outreach_budget must be an integer between 0 and 10,000,000' })
        }
        val = num
      }

      // Outreach channels validation
      if (k === 'outreach_channels') {
        if (val !== null && !Array.isArray(val)) {
          return jsonResponse(400, { message: 'outreach_channels must be an array of strings or null' })
        }
        if (Array.isArray(val)) {
          if (val.length > 50) return jsonResponse(400, { message: 'outreach_channels capped at 50 entries' })
          val = val.map(c => String(c).trim()).filter(Boolean)
        }
      }

      updates[k] = val
    }

    if (Object.keys(updates).length === 0) {
      return jsonResponse(400, { message: 'No valid schema fields found in update payload' })
    }

    // 5. Execute update
    // RLS is enforced because we used the ANON key and passed the user's JWT
    
    // Get current contact state to check for status change
    const { data: currentContact } = await supabase
      .from('contacts')
      .select('status, company, tenant_id, street_address, city, state, zip_code, website_url, phone')
      .eq('id', id)
      .single()

    let query = supabase
      .from('contacts')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)

    // Optional tenant_id enforcement from JWT if present
    const tenantId = user.user_metadata?.tenant_id || user.app_metadata?.tenant_id
    if (tenantId) {
      query = query.eq('tenant_id', tenantId)
    }

    const { data, error } = await query.select('*').single()

    if (error) {
      console.error('Database rejection:', error)
      return jsonResponse(400, { message: error.message, code: error.code })
    }

    // 6. Lead Conversion Logic (Enterprise & Locations)
    // If status changed from LEAD/New to something active, or if it was already active and company info is present
    const isConverting = (currentContact?.status === 'LEAD' || currentContact?.status === 'New') && 
                         (data.status !== 'LEAD' && data.status !== 'New');
    
    if (isConverting && data.company) {
      try {
        // Check if this company belongs to an Enterprise Profile
        // We'll look for an enterprise company that matches the company name or is part of the name
        const { data: enterprises } = await supabase
          .from('enterprise_companies')
          .select('id, name')
          .eq('tenant_id', data.tenant_id)

        const matchedEnterprise = enterprises?.find(e => 
          data.company.toLowerCase().includes(e.name.toLowerCase()) || 
          e.name.toLowerCase().includes(data.company.toLowerCase())
        );

        if (matchedEnterprise) {
          // Create or find a Location
          // Check if location already exists for this tenant and name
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
              
              // Link Location to Enterprise
              await supabase
                .from('enterprise_locations')
                .upsert([{
                  tenant_id: data.tenant_id,
                  enterprise_id: matchedEnterprise.id,
                  location_id: locationId
                }], { onConflict: 'enterprise_id,location_id' })
            }
          }

          if (locationId) {
            // Update contact with location_id
            await supabase
              .from('contacts')
              .update({ location_id: locationId })
              .eq('id', id)
          }
        }
      } catch (convErr) {
        console.error('Lead conversion logic failed:', convErr);
        // Don't fail the whole request if conversion logic fails
      }
    }

    return jsonResponse(200, { success: true, contact: data })

  } catch (err: any) {
    console.error('Edge Function Crash:', err)
    return jsonResponse(500, { message: 'Internal Server Error', details: err.message })
  }
})
