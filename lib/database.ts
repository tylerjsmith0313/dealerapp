
import { supabase } from './supabase';

export interface DatabaseResult<T> {
  data: T | null;
  error: any | null;
}

export const db = {
  contacts: {
    async getAll(tenantId: string) {
      return await supabase
        .from('contacts')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });
    },

    async getOne(id: string) {
      try {
        return await supabase
          .from('contacts')
          .select('*, research_logs(*)')
          .eq('id', id)
          .single();
      } catch (err: any) {
        console.error("Database query failed:", err);
        return {
          data: null,
          error: {
            message: err.message?.includes('fetch')
              ? "Database connection offline (Failed to fetch). Please check your internet connection and Supabase dashboard."
              : (err.message || "Failed to retrieve connection.")
          }
        };
      }
    },

    async create(payload: any) {
      try {
        const response = await supabase.functions.invoke('create-contact', {
          body: payload
        });
        if (!response.error) return response;
      } catch (err) {
        console.warn("Edge Function 'create-contact' failed, attempting direct DB fallback:", err);
      }

      // Fallback
      try {
        return await supabase
          .from('contacts')
          .insert([payload])
          .select('id')
          .single();
      } catch (err: any) {
        console.error("Direct contact creation failed:", err);
        return {
          data: null,
          error: {
            message: err.message?.includes('fetch')
              ? "Database connection offline (Failed to fetch). Please check your internet connection."
              : (err.message || "Failed to insert connection.")
          }
        };
      }
    },

    async update(id: string, payload: any) {
      try {
        const response = await supabase.functions.invoke('update-contact', {
          body: { id, data: payload }
        });
        
        if (!response.error) {
          return { data: response.data, error: null };
        }
        
        console.warn("Edge Function 'update-contact' failed, attempting direct DB fallback...");
      } catch (err) {
        console.warn("Edge Function 'update-contact' failed, attempting direct DB fallback:", err);
      }

      // Fallback
      try {
        const { data, error } = await supabase
          .from('contacts')
          .update(payload)
          .eq('id', id)
          .select()
          .single();

        return { data, error };
      } catch (err: any) {
        console.error("Direct contact update failed:", err);
        return {
          data: null,
          error: {
            message: err.message?.includes('fetch')
              ? "Database connection offline (Failed to fetch). Please check your internet connection."
              : (err.message || "Failed to update connection.")
          }
        };
      }
    },

    async bulkDelete(ids: string[], tenantId: string) {
      return await supabase
        .from('contacts')
        .delete()
        .eq('tenant_id', tenantId)
        .in('id', ids);
    },

    async delete(id: string) {
      return await supabase
        .from('contacts')
        .delete()
        .eq('id', id);
    },

    async getByCompany(tenantId: string, companyName: string) {
      return await supabase
        .from('contacts')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('company', companyName);
    },

    async getByOrganization(tenantId: string, organizationId: string) {
      return await supabase
        .from('contacts')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('organization_id', organizationId);
    },

    async search(tenantId: string, query: string) {
      return await supabase
        .from('contacts')
        .select('*')
        .eq('tenant_id', tenantId)
        .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%,email.ilike.%${query}%,company.ilike.%${query}%`)
        .limit(10);
    },

    async searchCompanies(tenantId: string, query: string) {
      return await supabase
        .from('contacts')
        .select('company, organization_id, website_url, phone, street_address, city')
        .eq('tenant_id', tenantId)
        .ilike('company', `%${query}%`)
        .not('company', 'is', null)
        .limit(10);
    },

    async deleteByCompany(tenantId: string, companyName: string) {
      return await supabase
        .from('contacts')
        .delete()
        .eq('tenant_id', tenantId)
        .eq('company', companyName);
    },
    
    async merge(sourceId: string, targetId: string, tenantId: string) {
      return await supabase.functions.invoke('merge-records', {
        body: { sourceId, targetId, tenantId }
      });
    }
  },

  research_logs: {
    async create(payload: any) {
      return await supabase
        .from('research_logs')
        .insert([payload])
        .select()
        .single();
    },
    async getByContact(contactId: string) {
      return await supabase
        .from('research_logs')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });
    }
  },

  opportunities: {
    async create(payload: any) {
      // 1. Prepare the data (Universal Mapping)
      const raw = payload.data || payload;
      
      const insertData = {
        tenant_id: raw.tenant_id || raw.account_id,
        contact_id: raw.contact_id || null,
        title: raw.title || raw.opportunity_title || 'Untitled Opportunity',
        product: raw.product || 'AgyntOS',
        amount: parseFloat(raw.amount || raw.value) || 0,
        stage: raw.stage || 'Discovery',
        priority: raw.priority || 'Medium',
        discount_type: raw.discount_type || 'none',
        discount_value: parseFloat(raw.discount_value) || 0,
        close_date: raw.close_date || raw.expected_close || null,
        next_step: raw.next_step || null,
        description: raw.description || raw.notes || null,
        created_by: raw.created_by || null
      };

      // 2. Attempt Edge Function Ingestion (Primary)
      try {
        const response = await supabase.functions.invoke('create-opportunity', {
          body: payload
        });
        if (!response.error) return response;
      } catch (err) {
        console.warn("Edge Function invocation failed, attempting direct DB fallback:", err);
      }

      // 3. Direct Database Fallback
      return await supabase
        .from('opportunities')
        .insert([insertData])
        .select('*')
        .single();
    },

    async update(id: string, payload: any) {
      const raw = payload.data || payload;
      const tenantId = raw.tenant_id || raw.account_id;

      if (!id || !tenantId) {
        return { error: { message: "ID and Tenant ID are required for updates." } };
      }

      // 1. Prepare Update Data
      const updateData: Record<string, any> = {};
      const allowedFields = [
        'title', 'product', 'amount', 'stage', 'priority',
        'discount_type', 'discount_value', 'close_date',
        'next_step', 'description'
      ];

      allowedFields.forEach(field => {
        if (raw[field] !== undefined) {
          updateData[field] = raw[field];
        }
      });

      // 2. Attempt Edge Function
      try {
        const response = await supabase.functions.invoke('update-opportunity', {
          body: { ...raw, id, tenant_id: tenantId }
        });
        if (!response.error) return response;
      } catch (err) {
        console.warn("Edge Function update failed, falling back to direct DB:", err);
      }

      // 3. Fallback
      return await supabase
        .from('opportunities')
        .update(updateData)
        .eq('id', id)
        .eq('tenant_id', tenantId)
        .select('*')
        .single();
    },

    async getByContact(contactId: string) {
      return await supabase
        .from('opportunities')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });
    },

    async search(tenantId: string, query: string) {
      return await supabase
        .from('opportunities')
        .select('*, contacts(name, email)')
        .eq('tenant_id', tenantId)
        .or(`title.ilike.%${query}%,product.ilike.%${query}%,stage.ilike.%${query}%`)
        .limit(10);
    }
  },

  research: {
    async addLog(payload: { contact_id?: string; enterprise_id?: string; name: string; type: string; url?: string; details?: string }) {
      try {
        return await supabase
          .from('research_logs')
          .insert(payload)
          .select()
          .single();
      } catch (err: any) {
        console.error("Direct research log insertion failed:", err);
        return {
          data: null,
          error: {
            message: err.message?.includes('fetch')
              ? "Database connection offline (Failed to fetch)."
              : (err.message || "Failed to add research log.")
          }
        };
      }
    },

    async getByEnterprise(enterpriseId: string) {
      return await supabase
        .from('research_logs')
        .select('*')
        .eq('enterprise_id', enterpriseId)
        .order('created_at', { ascending: false });
    },

    async deleteLog(id: string) {
      return await supabase
        .from('research_logs')
        .delete()
        .eq('id', id);
    }
  },

  signals: {
    async send(payload: {
      sender_email: string;
      target_tenant: string;
      target_user_email: string;
      signal_type: string;
      payload: any;
    }) {
      return await supabase
        .from('system_signals')
        .insert(payload);
    }
  },

  tenants: {
    async getUsers(tenantId: string) {
      return await supabase
        .from('user_profiles')
        .select('*')
        .eq('tenant_id', tenantId);
    },
    async completeSetup(tenantId: string) {
      return await supabase
        .from('tenants')
        .update({ setup_completed: true })
        .eq('id', tenantId);
    }
  },
  agyantsync: {
    async getSetup(tenantId: string) {
      return await supabase
        .from('agyantsync_setup')
        .select('*')
        .eq('tenant_id', tenantId)
        .maybeSingle();
    },
    async saveSetup(payload: any) {
      return await supabase
        .from('agyantsync_setup')
        .upsert(payload)
        .select()
        .single();
    },
    async getNodes(tenantId: string) {
      return await supabase
        .from('agyantsync_nodes')
        .select('*')
        .eq('tenant_id', tenantId);
    },
    async getConnections(tenantId: string) {
      return await supabase
        .from('agyantsync_connections')
        .select('*')
        .eq('tenant_id', tenantId);
    },
    async createNodes(nodes: any[]) {
      return await supabase
        .from('agyantsync_nodes')
        .insert(nodes)
        .select();
    },
    async createConnections(connections: any[]) {
      return await supabase
        .from('agyantsync_connections')
        .insert(connections)
        .select();
    },
    async updateNode(id: string, updates: any) {
      return await supabase
        .from('agyantsync_nodes')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
    },
    async deleteNode(id: string) {
      return await supabase
        .from('agyantsync_nodes')
        .delete()
        .eq('id', id);
    },
    async createConnection(sourceId: string, targetId: string, tenantId: string, label?: string) {
      return await supabase
        .from('agyantsync_connections')
        .insert([{
          source_node_id: sourceId,
          target_node_id: targetId,
          tenant_id: tenantId,
          label: label
        }])
        .select()
        .single();
    }
  },
  communications: {
    async getRecent(tenantId: string, limit = 10) {
      return await supabase
        .from('communications')
        .select('*, contacts(first_name, last_name, email)')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false })
        .limit(limit);
    },
    async getByContact(contactId: string) {
      return await supabase
        .from('communications')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });
    },
    async create(payload: any) {
      return await supabase
        .from('communications')
        .insert([payload])
        .select()
        .single();
    }
  },
  enterprise: {
    async getAll(tenantId: string) {
      return await supabase
        .from('enterprise_companies')
        .select('*')
        .eq('tenant_id', tenantId);
    },
    async list(tenantId: string) {
      return await this.getAll(tenantId);
    },
    async getOne(id: string) {
      return await supabase
        .from('enterprise_companies')
        .select('*, locations:enterprise_locations(locations(*)), research_logs(*)')
        .eq('id', id)
        .single();
    },
    async create(tenantId: string, payload: { name: string; website_url?: string; description?: string; industry?: string; logo_url?: string }) {
      return await supabase
        .from('enterprise_companies')
        .insert([{ tenant_id: tenantId, ...payload }])
        .select()
        .single();
    },
    async search(tenantId: string, query: string) {
      return await supabase
        .from('enterprise_companies')
        .select('*')
        .eq('tenant_id', tenantId)
        .ilike('name', `%${query}%`)
        .limit(10);
    },
    async update(id: string, payload: any) {
      return await supabase
        .from('enterprise_companies')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
    },
    async delete(id: string) {
      // 1. Fetch linked location IDs
      const { data: linkedLocations, error: locationsFetchError } = await supabase
        .from('enterprise_locations')
        .select('location_id')
        .eq('enterprise_id', id);

      if (locationsFetchError) {
        console.error('Error fetching linked locations:', locationsFetchError);
      }

      const locIds = (linkedLocations || []).map(l => l.location_id).filter(Boolean);

      // 2. Delete all contacts associated with the enterprise or its locations
      if (locIds.length > 0) {
        const { error: contactsLocError } = await supabase
          .from('contacts')
          .delete()
          .in('location_id', locIds);
        if (contactsLocError) {
          console.error('Error deleting contacts associated with locations:', contactsLocError);
        }
      }

      const { error: contactsEntError } = await supabase
        .from('contacts')
        .delete()
        .eq('enterprise_id', id);
      if (contactsEntError) {
        console.error('Error deleting contacts associated with enterprise:', contactsEntError);
      }

      // 3. Delete all opportunities associated with the enterprise
      const { error: oppsError } = await supabase
        .from('opportunities')
        .delete()
        .eq('enterprise_id', id);
      if (oppsError) {
        console.error('Error deleting opportunities associated with enterprise:', oppsError);
      }

      // 4. Delete all research logs associated with the enterprise
      const { error: logsError } = await supabase
        .from('research_logs')
        .delete()
        .eq('enterprise_id', id);
      if (logsError) {
        console.error('Error deleting research logs associated with enterprise:', logsError);
      }

      // 5. Delete all enterprise_locations mapping rows
      const { error: linksError } = await supabase
        .from('enterprise_locations')
        .delete()
        .eq('enterprise_id', id);
      if (linksError) {
        console.error('Error deleting enterprise_locations mapping:', linksError);
      }

      // 6. Delete all associated locations themselves
      if (locIds.length > 0) {
        const { error: deleteLocsError } = await supabase
          .from('locations')
          .delete()
          .in('id', locIds);
        if (deleteLocsError) {
          console.error('Error deleting locations:', deleteLocsError);
        }
      }

      // 7. Delete the enterprise itself
      const { data, error } = await supabase
        .from('enterprise_companies')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }
      return { data, error };
    },
    async bulkDelete(ids: string[]) {
      return await supabase
        .from('enterprise_companies')
        .delete()
        .in('id', ids);
    },
    async link(enterpriseId: string, contactId: string) {
      return await supabase
        .from('enterprise_locations')
        .insert([{ enterprise_id: enterpriseId, contact_id: contactId }])
        .select()
        .single();
    }
  },
  enterprises: {
    async list(tenantId: string) { return await db.enterprise.getAll(tenantId); },
    async getAll(tenantId: string) { return await db.enterprise.getAll(tenantId); },
    async create(tenantId: string, payload: any) { return await db.enterprise.create(tenantId, payload); },
    async link(enterpriseId: string, contactId: string) { return await db.enterprise.link(enterpriseId, contactId); }
  },
  locations: {
    async getAll(tenantId: string) {
      return await supabase
        .from('locations')
        .select('*')
        .eq('tenant_id', tenantId);
    },
    async create(tenantId: string, payload: any) {
      return await supabase
        .from('locations')
        .insert([{ ...payload, tenant_id: tenantId }])
        .select()
        .single();
    },
    async update(id: string, payload: any) {
      return await supabase
        .from('locations')
        .update(payload)
        .eq('id', id)
        .select()
        .single();
    },
    async delete(id: string) {
      const { error: contactsError } = await supabase
        .from('contacts')
        .update({ location_id: null })
        .eq('location_id', id);
      if (contactsError) {
        console.error('Error unlinking contacts from location:', contactsError);
      }

      const { error: linksError } = await supabase
        .from('enterprise_locations')
        .delete()
        .eq('location_id', id);
      if (linksError) {
        console.error('Error deleting enterprise_locations linked to location:', linksError);
      }

      const { data, error } = await supabase
        .from('locations')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }
      return { data, error };
    },
    async linkToEnterprise(tenantId: string, enterpriseId: string, locationId: string) {
      return await supabase
        .from('enterprise_locations')
        .insert([{ tenant_id: tenantId, enterprise_id: enterpriseId, location_id: locationId }]);
    },
    async synchronizeCluster(tenantId: string, enterpriseId: string, enterpriseName: string, locationId: string, originalCompanyName: string) {
      // 1. Link Location to Enterprise if not already linked
      await supabase
        .from('enterprise_locations')
        .upsert([{ 
          tenant_id: tenantId, 
          enterprise_id: enterpriseId, 
          location_id: locationId 
        }], { onConflict: 'enterprise_id,location_id' });

      // 2. Update all contacts previously associated with the standalone "company"
      return await supabase
        .from('contacts')
        .update({
          enterprise_id: enterpriseId,
          location_id: locationId,
          organization_id: enterpriseId,
          company: enterpriseName,
          street_address: originalCompanyName // Keep original name as street address for the "Location" display logic
        })
        .eq('tenant_id', tenantId)
        .eq('company', originalCompanyName);
    }
  },
  training: {
    async getTenantData(tenantId: string) {
      return await supabase
        .from('tenant_training_data')
        .select('*')
        .eq('tenant_id', tenantId)
        .maybeSingle();
    },
    async saveTenantData(tenantId: string, data: { business_description?: string; business_goals?: string }) {
      return await supabase
        .from('tenant_training_data')
        .upsert({ tenant_id: tenantId, ...data, updated_at: new Date().toISOString() })
        .select()
        .single();
    },
    async getResources(tenantId: string) {
      return await supabase
        .from('training_resources')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });
    },
    async addResource(tenantId: string, resource: { name: string; type: 'file' | 'link'; url?: string; content?: string }) {
      return await supabase
        .from('training_resources')
        .insert([{ tenant_id: tenantId, ...resource }])
        .select()
        .single();
    },
    async deleteResource(id: string) {
      return await supabase
        .from('training_resources')
        .delete()
        .eq('id', id);
    },
    async getProducts(tenantId: string) {
      return await supabase
        .from('product_offerings')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });
    },
    async saveProduct(tenantId: string, product: { id?: string; name: string; description?: string; price?: number; features?: string[] }) {
      const payload = {
        tenant_id: tenantId,
        name: product.name,
        description: product.description,
        price: product.price,
        features: product.features,
        updated_at: new Date().toISOString()
      };

      if (product.id) {
        return await supabase
          .from('product_offerings')
          .update(payload)
          .eq('id', product.id)
          .select()
          .single();
      } else {
        return await supabase
          .from('product_offerings')
          .insert([payload])
          .select()
          .single();
      }
    },
    async deleteProduct(id: string) {
      return await supabase
        .from('product_offerings')
        .delete()
        .eq('id', id);
    }
  },
  ai_commands: {
    async get(tenantId: string, query?: string) {
      try {
        const { data, error } = await supabase.functions.invoke('manage-ai-commands', {
          body: { action: 'query', tenant_id: tenantId, query }
        });
        if (!error) return { data, error: null };
      } catch (err) {
        console.warn("Edge Function 'manage-ai-commands' failed, attempting direct DB fallback:", err);
      }

      // Fallback
      let q = supabase
        .from('ai_commands')
        .select('*')
        .eq('tenant_id', tenantId);
      
      if (query) {
        q = q.ilike('prompt_variation', `%${query}%`);
      }
      
      return await q.order('created_at', { ascending: false });
    },
    async record(payload: { 
      tenant_id: string; 
      command_name: string; 
      prompt_variation: string; 
      tool_called: string; 
      outcome_success: boolean;
      user_feedback?: string;
    }) {
      try {
        const { data, error } = await supabase.functions.invoke('manage-ai-commands', {
          body: { action: 'record', ...payload }
        });
        if (!error) return { data, error: null };
      } catch (err) {
        console.warn("Edge Function 'manage-ai-commands' failed, attempting direct DB fallback:", err);
      }

      // Fallback
      return await supabase
        .from('ai_commands')
        .insert([payload])
        .select()
        .single();
    }
  },
  leads: {
    async getAll(tenantId: string) {
      return await supabase
        .from('leads')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });
    },
    async search(tenantId: string, query: string) {
      return await supabase
        .from('leads')
        .select('*')
        .eq('tenant_id', tenantId)
        .or(`name.ilike.%${query}%,company.ilike.%${query}%,email.ilike.%${query}%`)
        .limit(10);
    },
    async create(payload: any) {
      return await supabase
        .from('leads')
        .insert([payload])
        .select()
        .single();
    },
    async updateStatus(id: string, status: 'ACCEPTED' | 'REJECTED') {
      return await supabase
        .from('leads')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
    },
    async ingestIntelligentProspect(tenantId: string, userId: string, leadData: any, asEnterprise: boolean = false) {
      const { data, error } = await supabase.rpc('ingest_intelligent_prospect', {
        p_tenant_id: tenantId,
        p_user_id: userId,
        p_lead_data: leadData,
        p_as_enterprise: asEnterprise
      });
      return { data, error };
    },
    async accept(leadId: string, userId: string) {
      // 1. Get lead data first
      const { data: lead, error: leadError } = await supabase
        .from('leads')
        .select('*')
        .eq('id', leadId)
        .single();
      
      if (leadError || !lead) return { error: leadError || new Error("Lead not found") };

      // 2. Use the atomic ingestion method (treating it as an independent record by default unless specified)
      // We can check if name/company implies enterprise here or just default to false
      const { data: result, error: ingestError } = await this.ingestIntelligentProspect(
        lead.tenant_id,
        userId,
        {
          name: lead.name,
          company: lead.company,
          email: lead.email,
          phone: lead.phone,
          website: lead.website,
          address: lead.address,
          details: lead.details,
          is_verified: true
        },
        false // Default to independent, or we could add logic to check lead metadata
      );

      if (ingestError) return { error: ingestError };

      // 3. Update lead status is already handled by the RPC, but we'll ensure it here for double safety
      await this.updateStatus(leadId, 'ACCEPTED');

      return { data: result, error: null };
    }
  },
  user_actions: {
    async getAll(userId: string) {
      return await supabase
        .from('user_actions')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true });
    },
    async create(payload: any) {
      return await supabase
        .from('user_actions')
        .insert([payload])
        .select()
        .single();
    },
    async delete(id: string) {
      return await supabase
        .from('user_actions')
        .delete()
        .eq('id', id);
    }
  },

  call_intelligence: {
    async create(payload: any) {
      return await supabase
        .from('call_intelligence')
        .insert([payload])
        .select('*')
        .single();
    },
    async getByContact(contactId: string) {
      return await supabase
        .from('call_intelligence')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });
    },
    async syncWithNeuralNetwork(id: string) {
      console.log(`Synchronizing call intelligence ${id} with Thorne Neural Network...`);
      return { success: true };
    }
  }
};
