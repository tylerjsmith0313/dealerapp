import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  try {
    const { tenant_id, first_name, last_name, email, phone, company, message } = await req.json()

    if (!tenant_id || !first_name || !last_name || !email) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: tenant_id, first_name, last_name, email" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      )
    }

    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!)

    // 1. Create or Update Contact
    const { data: contact, error: contactError } = await supabase
      .from("contacts")
      .upsert({
        tenant_id,
        first_name,
        last_name,
        email,
        phone,
        company,
        status: 'New',
        tags: ['Lead Form']
      }, { onConflict: 'tenant_id,email' })
      .select()
      .single()

    if (contactError) throw contactError

    // 1.1. Lead Conversion Logic (Enterprise & Locations)
    if (company) {
      try {
        const { data: enterprises } = await supabase
          .from('enterprise_companies')
          .select('id, name')
          .eq('tenant_id', tenant_id)

        let matchedEnterprise = enterprises?.find(e => 
          company.toLowerCase().includes(e.name.toLowerCase()) || 
          e.name.toLowerCase().includes(company.toLowerCase())
        );

        if (!matchedEnterprise) {
          const { data: newEnterprise, error: entError } = await supabase
            .from('enterprise_companies')
            .insert([{
              tenant_id,
              name: company,
              status: 'Active'
            }])
            .select('id, name')
            .single()
          
          if (!entError && newEnterprise) {
            matchedEnterprise = newEnterprise;
          }
        }

        if (matchedEnterprise) {
          const { data: existingLocation } = await supabase
            .from('locations')
            .select('id')
            .eq('tenant_id', tenant_id)
            .eq('name', company)
            .maybeSingle()

          let locationId = existingLocation?.id;

          if (!locationId) {
            const { data: newLocation, error: locError } = await supabase
              .from('locations')
              .insert([{
                tenant_id,
                name: company,
                phone: phone
              }])
              .select('id')
              .single()
            
            if (!locError && newLocation) {
              locationId = newLocation.id;
              
              await supabase
                .from('enterprise_locations')
                .upsert([{
                  tenant_id,
                  enterprise_id: matchedEnterprise.id,
                  location_id: locationId
                }], { onConflict: 'enterprise_id,location_id' })
            }
          }

          if (locationId || matchedEnterprise.id) {
            await supabase
              .from('contacts')
              .update({ 
                location_id: locationId || undefined,
                enterprise_id: matchedEnterprise.id,
                organization_id: matchedEnterprise.id
              })
              .eq('id', contact.id)
          }
        }
      } catch (convErr) {
        console.error('Lead conversion logic failed:', convErr);
      }
    }

    // 2. Log Message to Communications
    if (message) {
      await supabase
        .from("communications")
        .insert({
          tenant_id,
          contact_id: contact.id,
          channel: 'WEB_CHAT',
          direction: 'INBOUND',
          subject: 'Lead Form Submission',
          body: message,
          status: 'received'
        })
    }

    // 3. Trigger Automated Outbound Email
    // Check if Mailgun is active for this tenant to route outbound emails correctly
    const emailSubject = `Welcome to AgyntSynq, ${first_name}!`
    const emailBody = `
      <h1>Hello ${first_name},</h1>
      <p>Thank you for reaching out to us. We have received your inquiry and one of our agents will be in touch with you shortly.</p>
      <p>Best regards,<br/>The AgyntSynq Team</p>
    `

    const activeFunction = 'send-email'
    console.log(`[Process Lead] Invoking outbound routing through: ${activeFunction}`)

    await supabase.functions.invoke(activeFunction, {
      body: {
        tenant_id,
        contact_id: contact.id,
        to: email,
        subject: emailSubject,
        body: emailBody,
        from_name: 'AgyntSynq Support'
      }
    })

    return new Response(
      JSON.stringify({ success: true, contact_id: contact.id }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )
  } catch (error: any) {
    console.error('Process Lead Error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    )
  }
})
