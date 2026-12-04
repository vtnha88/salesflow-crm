// Leads-specific hooks for state management and business logic
import { useMemo } from "react";
import { useCollection } from "@/shared/hooks";
import { LEAD_STATUS } from "@/shared/constants/status";

/**
 * Hook: useLeadList
 * - Fetches all leads and provides filtering/sorting utilities
 * - Uses memoization for performance when filters don't change
 */
export function useLeadList() {
  const leads = useCollection("leads");

  return {
    leads,
    total: leads.length,
    byStatus: useMemo(() => {
      return Object.fromEntries(
        Object.keys(LEAD_STATUS).map(status => [
          status,
          leads.filter(l => l.status === status)
        ])
      );
    }, [leads]),
  };
}

/**
 * Hook: useLeadForm
 * - Provides lead-specific form field options and defaults
 * - Used by LeadCreatePage and LeadEditPage
 */
export function useLeadFormDefaults() {
  return {
    defaults: {
      status: "new" as const,
      score: 0,
      source: "inbound" as const,
      tags: [],
    },
  };
}

