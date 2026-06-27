# Mailgun Integration Manual for AgyntSync

This manual explains how to configure and deploy a fully automated outbound & inbound email stream using Mailgun and Supabase Edge Functions.

The email flow behaves as follows:
- **Outbound Flow**: App -> Supabase (Edge Function: `send-email`) -> Mailgun API
- **Inbound Flow**: Sender -> Mailgun Webhook -> Supabase (Edge Function: `mailgun-inbound`) -> Real-time App Dashboard

---

## 1. Webhook and API Setup Prompt

When deploying this or explaining to an administrator, you can provide the following system requirement snapshot prompt:

```text
Please set up a Mailgun Integration for our Supabase backend.
1. Run "SUPABASE_MAILGUN.sql" in the Supabase SQL editor to ensure integration profiles are compatible.
2. Store your Mailgun Sending Domain, API Key, and Region ("US" or "EU") under the integration named "mailgun" (lowercase) in the public.user_integrations table configuration format:
   {
     "apiKey": "key-xxxxxxxxxxxxxxxxx",
     "domain": "yourdomain.com",
     "region": "US",
     "fromEmail": "notifications@yourdomain.com"
   }
3. Create an HTTP Forward Webhook in your Mailgun Control Panel under Routing rules:
   - Match Expression: catch_all() or match_recipient(".*@yourdomain.com")
   - Action: forward("https://<YOUR-PROJECT-REF>.supabase.co/functions/v1/mailgun-inbound")
4. Dispatched emails from the dashboard will route securely through the send-email Edge Function.
```

---

## 2. Supabase Secret Management Commands

Configure your default server-wide credentials inside your Supabase project using the following CLI commands:

```bash
# Set your Mailgun Private API Key
supabase secrets set MAILGUN_API_KEY=key-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Set your active Sending Domain (Sandbox or Verified Custom Domain)
supabase secrets set MAILGUN_DOMAIN=sandboxxxxxxxxxxxxxxxxxxxxxxxxxx.mailgun.org

# Set the active Mailgun cluster Region: US or EU (Defaults to US if empty)
supabase secrets set MAILGUN_REGION=US

# Set the default Sender Signature Email
supabase secrets set MAILGUN_FROM_EMAIL=notifications@yourdomain.com
```

---

## 3. Webhook Forward Configuration inside Mailgun

To route incoming customer emails into your live React Inbox:

1. Connect to the **Mailgun Control Panel**.
2. Go to **Sending -> Routes**.
3. Create a new Route:
   - **Expression Type**: `Catch All` (Matches all incoming emails if you own the whole domain) or `Match Recipient` (Matches a precise inbound mailbox, e.g., `.*@yourdomain.com` regex).
   - **Actions**: Click the **Forward** checkbox and insert your Supabase Edge Function endpoint:
     ```text
     https://<YOUR-SUPABASE-PROJECT-REF>.supabase.co/functions/v1/mailgun-inbound
     ```
   - **Description**: `AgyntSync Webhook Inbound Sync Router`.
4. Save the Route. Mailgun will now mirror incoming posts to the Edge Function in real-time.

---

## 4. Deploying the Custom Edge Functions

To deploy the newly initialized `mailgun-outbound` and `mailgun-inbound` functions, run:

```bash
# Deploy Outbound Email Dispatcher
supabase functions deploy send-email --no-verify-jwt

# Deploy Inbound Receiver Webhook
supabase functions deploy mailgun-inbound --no-verify-jwt
```
