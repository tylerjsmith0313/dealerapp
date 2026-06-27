
import { db } from './database';

export interface BulkLeadData {
  company: string;
  name: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  industry?: string;
  details?: string;
  linkedin?: string;
  jobTitle?: string;
  lat?: number;
  lng?: number;
  is_verified?: boolean;
  enterprise_name?: string;
  enterprise_id?: string;
}

export const bulkProcessor = {
  async processLeads(tenantId: string, userId: string, leads: BulkLeadData[], options: { createEnterprise?: boolean, enterpriseId?: string } = {}) {
    const results = {
      success: 0,
      failed: 0,
      errors: [] as any[],
      processedIds: [] as string[]
    };

    for (const lead of leads) {
      try {
        // Use the atomic Supabase RPC for high-integrity ingestion
        const { data, error } = await db.leads.ingestIntelligentProspect(
          tenantId,
          userId,
          lead,
          options.createEnterprise || false
        );

        if (error) throw error;
        if (data && data.success) {
          results.success++;
          const contactId = data.contact_id;
          results.processedIds.push(contactId);

          // If an enterpriseId was provided, link it
          if (options.enterpriseId) {
            await db.enterprises.link(options.enterpriseId, contactId);
          }
        } else if (data && !data.success) {
          throw new Error(data.error || 'Ingestion failed on database side');
        }
      } catch (err: any) {
        console.error("Atomic processing error for lead:", lead.company, err);
        results.failed++;
        results.errors.push({ company: lead.company, error: err.message });
      }
    }

    return results;
  }
};
