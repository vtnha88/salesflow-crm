// Contacts feature API
import { contactService } from "@/shared/services";
import type { Contact } from "@/shared/types";

/**
 * Contacts API - type-safe wrapper
 * - Handles all contact CRUD operations
 * - Contacts can be linked to companies and deals
 */
export const contactApi = {
  async getContacts(): Promise<Contact[]> {
    return contactService.list();
  },

  async getContact(id: string): Promise<Contact | undefined> {
    return contactService.get(id);
  },

  async createContact(data: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>) {
    return contactService.create(data);
  },

  async updateContact(id: string, patch: Partial<Contact>) {
    return contactService.update(id, patch);
  },

  async deleteContacts(ids: string | string[]) {
    return contactService.remove(ids);
  },
};
