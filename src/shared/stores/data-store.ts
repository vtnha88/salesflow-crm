/**
 * Demo data layer.
 * ------------------------------------------------------------------
 * Holds every CRM collection in a Zustand store persisted to
 * localStorage, so CRUD in the demo survives page reloads.
 *
 * Components should NOT write to this store directly – use the
 * functions in `src/services/*` instead. When you connect a real
 * backend, replace the service implementations and keep the UI as is.
 */
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CollectionName, Collections } from "@/shared/types";
import { seedData, type SeedData } from '@/shared/mocks';
import { APP_CONFIG } from "@/shared/constants/app";

interface DataState extends SeedData {
  insert: <K extends CollectionName>(name: K, item: Collections[K], atStart?: boolean) => void;
  patch: <K extends CollectionName>(name: K, id: string, patch: Partial<Collections[K]>) => void;
  remove: <K extends CollectionName>(name: K, ids: string[]) => void;
  replace: <K extends CollectionName>(name: K, items: Collections[K][]) => void;
  resetDemoData: () => void;
}

export const useDataStore = create<DataState>()(
  persist(
    (set) => ({
      ...structuredClone(seedData),
      insert: (name, item, atStart = true) =>
        set((s) => ({ [name]: atStart ? [item, ...s[name]] : [...s[name], item] }) as Partial<DataState>),
      patch: (name, id, patch) =>
        set(
          (s) =>
            ({
              [name]: (s[name] as Array<{ id: string }>).map((r) =>
                r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString() } : r
              ),
            }) as Partial<DataState>
        ),
      remove: (name, ids) =>
        set((s) => ({ [name]: (s[name] as Array<{ id: string }>).filter((r) => !ids.includes(r.id)) }) as Partial<DataState>),
      replace: (name, items) => set({ [name]: items } as Partial<DataState>),
      resetDemoData: () => set(structuredClone(seedData)),
    }),
    {
      name: `${APP_CONFIG.storagePrefix}-data`,
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
);
