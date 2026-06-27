import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
    const supabase = createClient(supabaseUrl!, supabaseServiceKey!)

    const { to, subject, body, contact_id, tenant_id, user_id, from_name, reply_to, ics_content, ics_filename } = await req.json()

    if (!to || !subject || !body) {
      throw new Error("Missing required fields: to, subject, body")
    }

    // 1. Fetch Mailgun Config from user_integrations relative to tenant_id or fallback env variables
    let apiKey = Deno.env.get("MAILGUN_API_KEY")
    let domain = Deno.env.get("MAILGUN_DOMAIN")
    let region = Deno.env.get("MAILGUN_REGION") || "US" // US or EU
    let fromEmail = Deno.env.get("MAILGUN_FROM_EMAIL") || "notifications@mailgun.agyantsync.ai"

    // If tenant_id is available, lookup tenant config override
    if (tenant_id) {
      const { data: integration } = await supabase
        .from("user_integrations")
        .select("encrypted_config, is_active")
        .eq("tenant_id", tenant_id)
        .eq("service_name", "mailgun")
        .maybeSingle()

      if (integration?.is_active && integration?.encrypted_config) {
        const conf = integration.encrypted_config
        if (conf.apiKey) apiKey = conf.apiKey
        if (conf.domain) domain = conf.domain
        if (conf.region) region = conf.region || "US"
        if (conf.fromEmail) fromEmail = conf.fromEmail
      }
    }

    if (!apiKey || !domain) {
      throw new Error("Mailgun integration is not configured. Please supply API key and Domain.")
    }

    // Determine target Mailgun Send REST Endpoint
    const mailgunUrl = region?.toUpperCase() === "EU"
      ? `https://api.eu.mailgun.net/v3/${domain}/messages`
      : `https://api.mailgun.net/v3/${domain}/messages`

    const finalFrom = from_name ? `${from_name} <${fromEmail}>` : fromEmail
    const authHeader = "Basic " + btoa(`api:${apiKey}`)
    
    let reqBody: any;
    let reqHeaders: Record<string, string> = {
      "Authorization": authHeader,
    };

    if (ics_content) {
      console.log(`[Mailgun Outbound] Formulating multipart form-data for calendar invite attachment.`);
      const fd = new FormData();
      fd.append("from", finalFrom);
      fd.append("to", to);
      fd.append("subject", subject);
      fd.append("html", body);
      if (reply_to) {
        fd.append("h:Reply-To", reply_to);
      }
      
      // Mailgun expects the file attachment either in "attachment"
      const blob = new Blob([ics_content], { type: "text/calendar" });
      fd.append("attachment", blob, ics_filename || "invite.ics");
      
      reqBody = fd;
    } else {
      const urlParams = new URLSearchParams()
      urlParams.append("from", finalFrom)
      urlParams.append("to", to)
      urlParams.append("subject", subject)
      urlParams.append("html", body)
      if (reply_to) {
        urlParams.append("h:Reply-To", reply_to)
      }
      
      reqBody = urlParams.toString();
      reqHeaders["Content-Type"] = "application/x-www-form-urlencoded";
    }

    console.log(`[Mailgun Outbound] Handshaking with ${mailgunUrl}`)
    const mailgunResponse = await fetch(mailgunUrl, {
      method: "POST",
      headers: reqHeaders,
      body: reqBody,
    })

    const mailgunData = await mailgunResponse.json()

    if (!mailgunResponse.ok) {
      throw new Error(`Mailgun Request Failed: ${mailgunData.message || "Unknown error"}`)
    }

    // 2. Track communication log
    const plainTextBody = body.replace(/<[^>]*>?/gm, "")

    const { data: comm, error: commError } = await supabase
      .from("communications")
      .insert([{
        tenant_id: tenant_id,
        contact_id: contact_id,
        user_id: user_id,
        channel: "EMAIL",
        direction: "OUTBOUND",
        subject: subject,
        body: plainTextBody,
        status: "SENT",
        metadata: {
          mailgun_id: mailgunData.id,
          recipient: to,
          full_response: mailgunData
        }
      }])
      .select()
      .single()

    if (commError) throw commError

    return new Response(JSON.stringify({ success: true, data: comm }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })

  } catch (err: any) {
    console.error("[Mailgun Outbound Error]:", err.message)
    return new Response(JSON.stringify({ error: err.message }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})
