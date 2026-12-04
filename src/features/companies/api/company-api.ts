// Companies feature API
import { companyService } from "@/shared/services";
import type { Company } from "@/shared/types";

/**
 * Companies API - centralized access to company data
 * - Companies are core entities that can have many contacts and deals
 */
export const companyApi = {
  async getCompanies(): Promise<Company[]> {
    return companyService.list();
  },

  async getCompany(id: string): Promise<Company | undefined> {
    return companyService.get(id);
  },

  async createCompany(data: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>) {
    return companyService.create(data);
  },

  async updateCompany(id: string, patch: Partial<Company>) {
    return companyService.update(id, patch);
  },

  async deleteCompanies(ids: string | string[]) {
    return companyService.remove(ids);
  },
};
