/**
 * Generic CRUD service factory.
 * ------------------------------------------------------------------
 * Every entity service (leadService, dealService, …) is created here.
 * Each method returns a Promise and simulates network latency, so the
 * UI already handles async loading/error states.
 *
 * API INTEGRATION: replace the bodies below with real HTTP calls, e.g.
 *
 *   list: () => http.get<Lead[]>("/api/leads"),
 *   create: (data) => http.post<Lead>("/api/leads", data),
 *
 * See docs/API_INTEGRATION in README.md.
 */
import type { CollectionName, Collections } from "@/shared/types";
import { useDataStore } from "@/shared/stores/data-store";
import { APP_CONFIG } from "@/shared/constants/app";

export const delay = (ms: number = APP_CONFIG.mockLatency) => new Promise((r) => setTimeout(r, ms));

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export type CreateInput<T> = Omit<T, "id" | "createdAt" | "updatedAt">;

export function createCrudService<K extends CollectionName>(name: K, idPrefix: string) {
  type T = Collections[K];
  const store = () => useDataStore.getState();

  return {
    async list(): Promise<T[]> {
      await delay();
      return store()[name] as T[];
    },
    async get(id: string): Promise<T | undefined> {
      await delay();
      return (store()[name] as unknown as Array<T & { id: string }>).find((r) => r.id === id);
    },
    async create(data: CreateInput<T>): Promise<T> {
      await delay();
      const record = { ...data, id: newId(idPrefix), createdAt: new Date().toISOString() } as unknown as T;
      store().insert(name, record);
      return record;
    },
    async update(id: string, patch: Partial<T>): Promise<void> {
      await delay();
      store().patch(name, id, patch);
    },
    async remove(id: string | string[]): Promise<void> {
      await delay();
      store().remove(name, Array.isArray(id) ? id : [id]);
    },
    /** Optimistic synchronous update – used for drag & drop. */
    updateNow(id: string, patch: Partial<T>) {
      store().patch(name, id, patch);
    },
    replaceAll(items: T[]) {
      store().replace(name, items);
    },
  };
}
