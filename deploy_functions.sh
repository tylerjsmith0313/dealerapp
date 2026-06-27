#!/bin/bash

# AgyntSync: Supabase Edge Functions Deployment Script
# This script deploys all functions in the supabase/functions directory.

# Prerequisites:
# 1. Supabase CLI installed (npm install -g supabase)
# 2. Supabase project initialized (supabase init)
# 3. Logged in (supabase login)
# 4. Project linked (supabase link --project-ref your-project-ref)

echo "🚀 Starting deployment of AgyntSync Edge Functions..."

# List of functions to deploy
FUNCTIONS=(
  "create-contact"
  "create-opportunity"
  "manage-ai-commands"
  "send-email"
  "mailgun-inbound"
  "process-lead"
  "provision-tenant-domain"
  "save-agyantsync-setup"
  "update-contact"
  "update-opportunity"
)

for func in "${FUNCTIONS[@]}"; do
  echo "📦 Deploying function: $func..."
  supabase functions deploy "$func" --no-verify-jwt
done

echo "✅ All functions deployed successfully!"
