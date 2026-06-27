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

    const contentType = req.headers.get("content-type") || ""
    
    let fromEmail = ""
    let toEmail = ""
    let subject = ""
    let textBody = ""
    let htmlBody = ""
    let messageId = ""
    let rawBody: any = {}

    if (contentType.includes("application/json")) {
      rawBody = await req.json()
      fromEmail = rawBody.sender || rawBody.From || ""
      toEmail = rawBody.recipient || rawBody.To || ""
      subject = rawBody.subject || rawBody.Subject || ""
      textBody = rawBody["body-plain"] || rawBody.TextBody || ""
      htmlBody = rawBody["body-html"] || rawBody.HtmlBody || ""
      messageId = rawBody["Message-Id"] || rawBody.MessageID || ""
    } else {
      // Parse multi-part/form-data or application/x-www-form-urlencoded
      const fd = await req.formData()
      
      fromEmail = fd.get("sender")?.toString() || fd.get("From")?.toString() || ""
      toEmail = fd.get("recipient")?.toString() || fd.get("To")?.toString() || ""
      subject = fd.get("subject")?.toString() || fd.get("Subject")?.toString() || ""
      textBody = fd.get("body-plain")?.toString() || fd.get("TextBody")?.toString() || ""
      htmlBody = fd.get("body-html")?.toString() || fd.get("HtmlBody")?.toString() || ""
      messageId = fd.get("Message-Id")?.toString() || fd.get("MessageID")?.toString() || ""
      
      // Catalog plain fields for recording raw payload
      fd.forEach((value, key) => {
        if (typeof value === "string") {
          rawBody[key] = value
        }
      })
    }

    console.log(`[Mailgun Inbound Webhook] Sender: ${fromEmail}, Recipient: ${toEmail}`)

    if (!fromEmail) {
      throw new Error("Missing critical sender metadata from payload.")
    }

    // 1. Resolve contact across systems
    const { data: contacts, error: contactError } = await supabase
      .from("contacts")
      .select("id, tenant_id")
      .eq("email", fromEmail)
      .limit(1)

    if (contactError) throw contactError

    let contactId = null
    let tenantId = null

    if (contacts && contacts.length > 0) {
      contactId = contacts[0].id
      tenantId = contacts[0].tenant_id
      console.log(`[Mailgun Inbound] Linked email sender to contact ${contactId} in tenant ${tenantId}`)
    } else {
      console.warn(`[Mailgun Inbound] Unindexed contact sender: ${fromEmail}`)
    }

    // 2. Insert email entry into received_emails (Inbox Hub)
    const { error: emailLogError } = await supabase
      .from("received_emails")
      .insert([{
        sender: fromEmail,
        recipient: toEmail,
        subject: subject,
        body_plain: textBody,
        body_html: htmlBody,
        metadata: {
          mailgun_message_id: messageId,
          raw_payload: rawBody
        }
      }])

    if (emailLogError) {
      console.error("[Mailgun Inbound] Failed saving received mail error:", emailLogError)
    }

    // 3. Update timeline if tenant link is active
    if (tenantId && contactId) {
      const { error: commError } = await supabase
        .from("communications")
        .insert([{
          tenant_id: tenantId,
          contact_id: contactId,
          channel: "EMAIL",
          direction: "INBOUND",
          subject: subject,
          body: textBody || htmlBody || "[Empty Body]",
          status: "RECEIVED",
          metadata: {
            mailgun_message_id: messageId
          }
        }])

      if (commError) throw commError
      console.log(`[Mailgun Inbound] Timeline update logged to database for tenant ${tenantId}`)
    }

    return new Response(JSON.stringify({ status: "success", matched: !!contactId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })

  } catch (err: any) {
    console.error("[Mailgun Inbound Webhook Error]:", err.message)
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})
