
import { ReactNode } from 'react';

export type UserRole = 'Admin' | 'VP' | 'Director' | 'Manager' | 'User' | 'IT' | 'Marketing';

export interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  setup_completed: boolean;
  created_at: string;
}

export interface User {
  id: string;
  tenant_id: string; // Multi-tenant partition key
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  permissions: UserRole;
  parentId?: string;
  created_at: string;
}

export interface Contact {
  id: string;
  tenant_id: string; // Multi-tenant partition key
  first_name: string;
  last_name: string;
  company?: string;
  email?: string;
  phone?: string;
  status: string;
  added_date: string;
  created_by: string;
  assigned_to_email?: string;
  // Metadata for Thorne Neural Network
  job_title?: string;
  website_url?: string;
  linkedin_url?: string;
  twitter_handle?: string;
  instagram_handle?: string;
  street_address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  office_phone?: string;
  office_ext?: string;
  outreach_channels?: string[];
  outreach_budget?: number;
  demeanor?: 'Analytical' | 'Driver' | 'Amiable' | 'Expressive' | 'Not set';
  pace?: 'Slow' | 'Moderate' | 'Fast' | 'Not set';
  tags?: string[];
  executive_summary?: string;
  research_notes?: string;
  dynamic_segments?: any;
  summary?: string;
  node_integrity?: number;
  risk_score?: number;
}

export interface FeedCardData {
  id: string;
  icon: ReactNode;
  label: string;
  value: string;
  subValueLabel?: string;
  accentColor: string;
}

export interface AuditEntry {
  id: string;
  tenant_id: string;
  timestamp: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'MOVE';
  details: string;
}

export enum AIProvider {
  OPENAI = 'OpenAI',
  ANTHROPIC = 'Anthropic',
  GOOGLE = 'Google',
}

// Added missing exports for UI components
export interface InputProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
  type?: string;
  icon?: ReactNode;
}

export interface TenantConfig {
  ownerFirstName: string;
  ownerLastName: string;
  ownerEmail: string;
  ownerJobTitle: string;
  ownerPhone: string;
  tenantName: string;
  companyAddress: string;
  supabase: { url: string; anonKey: string; serviceRole: string };
  twilio: { accountSid: string; authToken: string; fromNumber: string };
  zoom: { clientId: string; clientSecret: string; accountId: string };
  ai: { provider: AIProvider; apiKey: string };
  resend: { 
    apiKey: string; 
    fromName?: string;
  };
  dns: { provider: string; apiKey: string; domain: string };
  gifting: { postalyticsKey: string; sendosoKey: string };
}

export interface ProductSelection {
  agyantos: boolean;
  agyantsync: boolean;
  thorneNeural: boolean;
}

export interface Governance {
  tos: boolean;
  privacy: boolean;
  mua: boolean;
}

export enum TenantMode {
  INDIVIDUAL = 'INDIVIDUAL',
  MULTI_TENANT = 'MULTI_TENANT',
  EXISTING = 'EXISTING',
}

export type WizardStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface CustomerFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  companyName: string;
  jobTitle: string;
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface AgyntSyncSetup {
  id: string;
  tenant_id: string;
  industry: string;
  goals: string[];
  automations: string[];
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export type NodeType = 'SIGNAL' | 'KNOWLEDGE' | 'SKILL' | 'ENGINE';

export interface AgyntSyncNode {
  id: string;
  tenant_id: string;
  type: NodeType;
  label: string;
  description?: string;
  config: any;
  position_x: number;
  position_y: number;
  created_at: string;
  updated_at: string;
}

export interface AgyntSyncConnection {
  id: string;
  tenant_id: string;
  source_node_id: string;
  target_node_id: string;
  label?: string;
  created_at: string;
}

export interface NodeData {
  id: string;
  parentId?: string;
  label: string;
  description: string;
  type: string;
  x: number;
  y: number;
  branchLabel?: string;
  color?: string;
}

export const CAMPAIGN_TYPES = [
  'Cold Outreach',
  'Warm Outreach',
  'Inbound Lead',
  'Renewal',
  'Referral Request',
  'Event Follow-up'
];

export interface Connection {
  id: string;
  from: string;
  to: string;
  label?: string;
}
