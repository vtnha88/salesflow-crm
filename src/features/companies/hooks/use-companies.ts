// Companies feature hooks
import { useMemo } from "react";
import { useCollection } from "@/shared/hooks";

/**
 * Hook: useCompanyList
 * - Fetches companies with related counts (contacts, deals)
 * - Used by company list and grid views
 */
export function useCompanyList() {
  const companies = useCollection("companies");
  const contacts = useCollection("contacts");
  const deals = useCollection("deals");

  return useMemo(() => ({
    companies,
    getCompanyStats: (companyId: string) => ({
      contactCount: contacts.filter(c => c.companyId === companyId).length,
      dealCount: deals.filter(d => d.companyId === companyId).length,
      totalDealValue: deals
        .filter(d => d.companyId === companyId)
        .reduce((sum, d) => sum + (d.value || 0), 0),
    }),
  }), [companies, contacts, deals]);
}
