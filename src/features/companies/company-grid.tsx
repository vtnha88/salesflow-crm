import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Globe, MapPin, Plus, Search, Users } from "lucide-react";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { AvatarGroup, CompanyLogo } from "@/shared/components/crm/entity-avatar";
import { StatusBadge } from "@/shared/components/crm/badges";
import { GridPager, GridToolbar, usePaged } from "@/shared/components/crm/record-helpers";
import { COMPANY_STATUS, toOptions } from "@/shared/constants/status";
import { INDUSTRIES } from "@/shared/mocks/_seed";
import { contactName } from '@/shared/mocks';
import { useCollection } from "@/shared/hooks/use-data";
import { useDebounced } from "@/shared/hooks/use-misc";
import { formatCurrency, formatNumber } from "@/shared/utils/format";
import { CompanyViewSwitcher } from "./company-list";

export function CompanyGridPage() {
  const companies = useCollection("companies");
  const contacts = useCollection("contacts");
  const deals = useCollection("deals");
  const [q, setQ] = useState("");
  const [industry, setIndustry] = useState("all");
  const [status, setStatus] = useState("all");
  const query = useDebounced(q);

  const filtered = useMemo(
    () =>
      companies.filter(
        (c) =>
          (industry === "all" || c.industry === industry) &&
          (status === "all" || c.status === status) &&
          `${c.name} ${c.domain} ${c.city}`.toLowerCase().includes(query.toLowerCase())
      ),
    [companies, industry, status, query]
  );
  const paged = usePaged(filtered, 12);

  return (
    <>
      <PageHeader
        title="Companies"
        description="Browse accounts at a glance."
        breadcrumbs={[{ label: "Companies", href: "/companies" }, { label: "Grid" }]}
        actions={
          <>
            <CompanyViewSwitcher />
            <Button size="sm" asChild>
              <Link to="/companies/new"><Plus /> New company</Link>
            </Button>
          </>
        }
      />
      <GridToolbar>
        <div className="sm:w-72">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search companies…" leftIcon={<Search />} />
        </div>
        <Select className="sm:w-44" value={industry} onValueChange={setIndustry} options={[{ value: "all", label: "All industries" }, ...INDUSTRIES.map((i) => ({ value: i, label: i }))]} />
        <Select className="sm:w-40" value={status} onValueChange={setStatus} options={[{ value: "all", label: "All statuses" }, ...toOptions(COMPANY_STATUS)]} />
      </GridToolbar>

      {filtered.length === 0 ? (
        <Card><EmptyState icon={Search} title="No companies found" description="Try another industry or search term." /></Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {paged.items.map((c) => {
            const people = contacts.filter((ct) => ct.companyId === c.id);
            const open = deals.filter((d) => d.companyId === c.id && d.status === "open");
            return (
              <Card key={c.id} className="group flex flex-col p-5 transition hover:border-ring/40 hover:shadow-pop">
                <div className="flex items-start gap-3">
                  <CompanyLogo name={c.name} hue={c.hue} size="xl" className="rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <Link to={`/companies/${c.id}`} className="block truncate text-base font-semibold hover:text-primary">{c.name}</Link>
                    <a href={`https://${c.domain}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary">
                      <Globe className="size-3" /> {c.domain}
                    </a>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <StatusBadge kind="company" value={c.status} />
                      <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">{c.industry}</span>
                    </div>
                  </div>
                </div>
                <p className="mt-4 line-clamp-2 text-[13px] text-muted-foreground">{c.description}</p>
                <dl className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-surface-muted p-3 text-center">
                  <div><dt className="text-[11px] text-muted-foreground">Employees</dt><dd className="text-sm font-semibold tabular">{formatNumber(c.employees, true)}</dd></div>
                  <div><dt className="text-[11px] text-muted-foreground">Revenue</dt><dd className="text-sm font-semibold tabular">{formatCurrency(c.annualRevenue, { compact: true })}</dd></div>
                  <div><dt className="text-[11px] text-muted-foreground">Open deals</dt><dd className="text-sm font-semibold tabular">{open.length}</dd></div>
                </dl>
                <div className="mt-4 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="size-3.5" /> {c.city}</span>
                  {people.length ? (
                    <AvatarGroup size="xs" max={3} people={people.map((p) => ({ name: contactName(p), hue: p.avatarHue }))} />
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground"><Users className="size-3.5" /> No contacts</span>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <GridPager page={paged.page} pages={paged.pages} setPage={paged.setPage} total={filtered.length} />
    </>
  );
}
