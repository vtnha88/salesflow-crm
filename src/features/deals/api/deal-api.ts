// Deals feature API - type-safe wrapper around dealService
import { dealService } from "@/shared/services";
import type { Deal } from "@/shared/types";

export const dealApi = {
  /**
   * Fetch all deals
   * - Used by pipeline board and deals list
   * - Returned deals can be grouped by stage
   */
  async getDeals(): Promise<Deal[]> {
    return dealService.list();
  },

  /**
   * Fetch single deal by ID
   */
  async getDeal(id: string): Promise<Deal | undefined> {
    return dealService.get(id);
  },

  /**
   * Create new deal
   * - Automatically generates ID and sets initial stage to first stage in pipeline
   * - Initial probability = 50% by default
   */
  async createDeal(data: Omit<Deal, 'id' | 'createdAt' | 'updatedAt'>) {
    return dealService.create(data);
  },

  /**
   * Update deal
   * - Used when moving deals between pipeline stages (stage change)
   * - Also used for updating probability, value, close date
   */
  async updateDeal(id: string, patch: Partial<Deal>) {
    return dealService.update(id, patch);
  },

  /**
   * Delete single or multiple deals
   */
  async deleteDeals(ids: string | string[]) {
    return dealService.remove(ids);
  },
};
