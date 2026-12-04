// Leads feature API - wrapper around shared leadService for type safety
import { leadService } from "@/shared/services";
import type { Lead } from "@/shared/types";

export const leadApi = {
  /**
   * Fetch all leads
   * - Already handles mock latency simulation
   * - Returns leads sorted by creation date (newest first)
   */
  async getLeads(): Promise<Lead[]> {
    return leadService.list();
  },

  /**
   * Fetch single lead by ID
   * - Returns undefined if lead not found
   */
  async getLead(id: string): Promise<Lead | undefined> {
    return leadService.get(id);
  },

  /**
   * Create new lead
   * - Automatically generates ID and timestamps
   * - Returns created lead object
   */
  async createLead(data: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) {
    return leadService.create(data);
  },

  /**
   * Update lead
   * - Only updates provided fields (partial update)
   * - Preserves other fields
   */
  async updateLead(id: string, patch: Partial<Lead>) {
    return leadService.update(id, patch);
  },

  /**
   * Delete single or multiple leads
   * - Safe to call with single ID or array
   */
  async deleteLeads(ids: string | string[]) {
    return leadService.remove(ids);
  },
};
