// deno-lint-ignore-file no-explicit-any
// @ts-ignore
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

(Deno as any).serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(
      (Deno as any).env.get("SUPABASE_URL")!,
      (Deno as any).env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } }
    );

    const { tenant_id, user_email } = await req.json();

    if (!tenant_id || !user_email) {
      return new Response(JSON.stringify({ error: "Missing tenant_id or user_email" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1. Fetch Tenant
    const { data: tenant, error: tError } = await supabase
      .from("tenants")
      .select("*")
      .eq("id", tenant_id)
      .single();

    if (tError || !tenant) {
      throw new Error(`Tenant not found: ${tError?.message}`);
    }

    // 2. Extract Domain from Email
    const domain = user_email.split('@')[1];
    if (!domain) throw new Error("Invalid user_email domain");

    console.log(`[Provision] Preparing domain: ${domain} for tenant ${tenant_id}`);

    // In a real email provider setup, you'd call their domain API if you have a dedicated domain
    
    // 5. Update Tenant Table
    const { error: updError } = await supabase
      .from("tenants")
      .update({
        domain: domain,
        email_status: 'pending',
      })
      .eq("id", tenant_id);

    if (updError) {
      console.error(`[Provision] Failed to update tenant:`, updError);
    }

    // 6. Send Email with Instructions
    const emailBody = `
Hello,

Your AgyntSync communication engine is ready for setup. To enable sending from your domain (${domain}), please ensure your Mailgun API key is configured in the dashboard.

Best,
AgyntSync Team
    `;

    // Use the existing send-email function logic or just call it
    await supabase.functions.invoke('send-email', {
      body: {
        tenant_id,
        contact_id: '00000000-0000-0000-0000-000000000000', // System contact or just a placeholder
        to: user_email,
        subject: `Setup for ${domain}`,
        body: emailBody
      }
    });

    return new Response(JSON.stringify({ 
      success: true, 
      domain: domain,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e: any) {
    console.error('[Provision] Critical Failure:', e);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
