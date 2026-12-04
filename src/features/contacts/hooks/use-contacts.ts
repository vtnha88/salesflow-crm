// Contacts feature hooks
import { useMemo } from "react";
import { useCollection, useLookup } from "@/shared/hooks";

/**
 * Hook: useContactList
 * - Provides contact data with company lookup for rendering
 * - Memoized to prevent unnecessary re-renders
 */
export function useContactList() {
  const contacts = useCollection("contacts");
  const companyLookup = useLookup("companies");

  return useMemo(() => ({
    contacts,
    companyLookup,
    totalContacts: contacts.length,
  }), [contacts, companyLookup]);
}
