import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Link2, Mail, Phone, Plus, Search } from "lucide-react";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { Tooltip } from "@/shared/components/ui/primitives";
import { CompanyLogo, EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { StatusBadge } from "@/shared/components/crm/badges";
import { GridPager, GridToolbar, usePaged } from "@/shared/components/crm/record-helpers";
import { CONTACT_STATUS, toOptions } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { useDebounced } from "@/shared/hooks/use-misc";
import { contactName } from '@/shared/mocks';
import { formatRelative } from "@/shared/utils/format";
import { ContactViewSwitcher } from "./contact-list";

export function ContactGridPage() {
  const contacts = useCollection("contacts");
  const companies = useLookup("companies");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [company, setCompany] = useState("all");
  const query = useDebounced(q);

  const filtered = useMemo(
    () =>
      contacts.filter(
        (c) =>
          (status === "all" || c.status === status) &&
          (company === "all" || c.companyId === company) &&
          `${contactName(c)} ${c.email} ${c.title}`.toLowerCase().includes(query.toLowerCase())
      ),
    [contacts, status, company, query]
  );
  const paged = usePaged(filtered, 12);

  return (
    <>
      <PageHeader
        title="Contacts"
        description="Your relationship directory."
        breadcrumbs={[{ label: "Contacts", href: "/contacts" }, { label: "Grid" }]}
        actions={
          <>
            <ContactViewSwitcher />
            <Button size="sm" asChild>
              <Link to="/contacts/new"><Plus /> New contact</Link>
            </Button>
          </>
        }
      />
      <GridToolbar>
        <div className="sm:w-72">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search contacts…" leftIcon={<Search />} />
        </div>
        <Select className="sm:w-40" value={status} onValueChange={setStatus} options={[{ value: "all", label: "All statuses" }, ...toOptions(CONTACT_STATUS)]} />
        <Select className="sm:w-52" value={company} onValueChange={setCompany} options={[{ value: "all", label: "All companies" }, ...[...companies.values()].map((c) => ({ value: c.id, label: c.name }))]} />
      </GridToolbar>

      {filtered.length === 0 ? (
        <Card><EmptyState icon={Search} title="No contacts found" description="Adjust your filters to see more people." /></Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {paged.items.map((c) => {
            const co = companies.get(c.companyId);
            const name = contactName(c);
            return (
              <Card key={c.id} className="group overflow-hidden text-center transition hover:border-ring/40 hover:shadow-pop">
                <div className="h-14 bg-gradient-to-r" style={{ backgroundImage: `linear-gradient(120deg, oklch(0.93 0.05 ${c.avatarHue}), oklch(0.96 0.03 ${(c.avatarHue + 60) % 360}))` }} />
                <div className="-mt-8 px-5 pb-5">
                  <Link to={`/contacts/${c.id}`} className="inline-block rounded-full ring-4 ring-card">
                    <EntityAvatar name={name} hue={c.avatarHue} size="xl" />
                  </Link>
                  <Link to={`/contacts/${c.id}`} className="mt-2 block truncate font-semibold hover:text-primary">{name}</Link>
                  <p className="truncate text-xs text-muted-foreground">{c.title}</p>
                  {co && (
                    <Link to={`/companies/${co.id}`} className="mx-auto mt-3 flex w-fit items-center gap-1.5 rounded-full border px-2 py-1 text-xs hover:bg-accent">
                      <CompanyLogo name={co.name} hue={co.hue} size="xs" className="size-4 rounded text-[8px]" />
                      {co.name}
                    </Link>
                  )}
                  <div className="mt-4 flex justify-center gap-2">
                    <Tooltip content={c.email}>
                      <Button variant="outline" size="icon-sm" asChild><a href={`mailto:${c.email}`} aria-label="Email"><Mail /></a></Button>
                    </Tooltip>
                    <Tooltip content={c.phone}>
                      <Button variant="outline" size="icon-sm" asChild><a href={`tel:${c.phone}`} aria-label="Call"><Phone /></a></Button>
                    </Tooltip>
                    <Tooltip content={c.linkedin}>
                      <Button variant="outline" size="icon-sm" asChild><a href={`https://${c.linkedin}`} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Link2 /></a></Button>
                    </Tooltip>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs">
                    <StatusBadge kind="contact" value={c.status} />
                    <span className="text-muted-foreground">{formatRelative(c.lastContactedAt)}</span>
                  </div>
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
