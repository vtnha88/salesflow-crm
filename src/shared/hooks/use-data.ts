/**
 * Read hooks for CRM data. Pages read through these hooks so the data
 * source can be swapped (e.g. for TanStack Query + REST) in one place.
 */
import { useMemo } from "react";
import { useDataStore } from "@/shared/stores/data-store";
import type { CollectionName, Collections } from "@/shared/types";
import { CURRENT_USER_ID, contactName } from '@/shared/mocks';

export function useCollection<K extends CollectionName>(name: K): Collections[K][] {
  return useDataStore((s) => s[name]) as Collections[K][];
}

export function useRecord<K extends CollectionName>(name: K, id: string | undefined): Collections[K] | undefined {
  return useDataStore((s) => (s[name] as unknown as Array<Collections[K] & { id: string }>).find((r) => r.id === id));
}

/** id → record lookup map for fast joins in tables. */
export function useLookup<K extends CollectionName>(name: K) {
  const list = useCollection(name);
  return useMemo(() => new Map((list as unknown as Array<Collections[K] & { id: string }>).map((r) => [r.id, r])), [list]);
}

export function useCurrentUser() {
  return useRecord("users", CURRENT_USER_ID)!;
}

/** Options arrays for select inputs. */
export function useEntityOptions() {
  const users = useCollection("users");
  const companies = useCollection("companies");
  const contacts = useCollection("contacts");
  const products = useCollection("products");
  const stages = useCollection("stages");
  return useMemo(
    () => ({
      users: users.map((u) => ({ value: u.id, label: u.name })),
      companies: companies.map((c) => ({ value: c.id, label: c.name })),
      contacts: contacts.map((c) => ({ value: c.id, label: contactName(c) })),
      products: products.filter((p) => p.status !== "archived").map((p) => ({ value: p.id, label: p.name })),
      stages: [...stages].sort((a, b) => a.order - b.order).map((s) => ({ value: s.id, label: s.name })),
    }),
    [users, companies, contacts, products, stages]
  );
}
