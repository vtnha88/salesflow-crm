import { Link, useParams } from "react-router-dom";
import { Building2, Calendar, Globe, MapPin, Pencil, Phone, Plus, Trash2, Users } from "lucide-react";
import { DetailCrumbs } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/primitives";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { FadeIn } from "@/shared/components/motion";
import { CompanyLogo } from "@/shared/components/crm/entity-avatar";
import { ActivityTimeline, ContactInfoCard, DetailList, ProfileHeader } from "@/shared/components/crm/crm-widgets";
import { PersonCell, TagList } from "@/shared/components/crm/cells";
import { StatusBadge } from "@/shared/components/crm/badges";
import { RecordNotFound, useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { LogActivityDialog } from "@/shared/components/crm/log-activity-dialog";
import { DonutChart } from "@/shared/components/charts/charts";
import { useCollection, useLookup, useRecord } from "@/shared/hooks/use-data";
import { companyService } from '@/shared/services';
import { contactName } from '@/shared/mocks';
import { formatCurrency, formatDate, formatNumber } from "@/shared/utils/format";

export function CompanyDetailsPage() {
  const { id } = useParams();
  const company = useRecord("companies", id);
  const contacts = useCollection("contacts");
  const deals = useCollection("deals");
  const activities = useCollection("activities");
  const customers = useCollection("customers");
  const stages = useLookup("stages");
  const users = useLookup("users");
  const remove = useDeleteRecords({ entity: "Company", remove: (ids) => companyService.remove(ids), redirectTo: "/companies" });

  if (!company) return <RecordNotFound entity="Company" backHref="/companies" />;
  const people = contacts.filter((c) => c.companyId === company.id);
  const companyDeals = deals.filter((d) => d.companyId === company.id);
  const open = companyDeals.filter((d) => d.status === "open");
  const won = companyDeals.filter((d) => d.status === "won");
  const companyActivity = activities.filter((a) => companyDeals.some((d) => d.id === a.related.id) || people.some((p) => p.id === a.related.id));
  const customer = customers.find((c) => c.companyId === company.id);
  const owner = users.get(company.ownerId);
  const byStage = Object.values(
    open.reduce<Record<string, { name: string; value: number; color: string }>>((acc, d) => {
      const s = stages.get(d.stageId);
      if (s) acc[s.id] = { name: s.name, value: (acc[s.id]?.value ?? 0) + d.value, color: s.color };
      return acc;
    }, {})
  );

  return (
    <>
      <DetailCrumbs title={company.name} items={[{ label: "Companies", href: "/companies" }, { label: company.name }]} />
      <FadeIn delay={0.1} duration={0.5}>
        <ProfileHeader
          avatar={<CompanyLogo name={company.name} hue={company.hue} size="2xl" className="rounded-xl" />}
          title={company.name}
          badges={<StatusBadge kind="company" value={company.status} />}
          subtitle={company.description}
          meta={[
            { icon: <Globe />, label: <a href={`https://${company.domain}`} target="_blank" rel="noreferrer" className="hover:text-primary">{company.domain}</a> },
            { icon: <Building2 />, label: company.industry },
            { icon: <MapPin />, label: `${company.city}, ${company.country}` },
            { icon: <Calendar />, label: `Founded ${company.founded}` },
          ]}
          actions={
            <>
              <LogActivityDialog related={{ type: "company", id: company.id, name: company.name }} />
              <Button variant="outline" size="sm" asChild><Link to={`/companies/${company.id}/edit`}><Pencil /> Edit</Link></Button>
              <Button variant="outline" size="sm" className="text-danger" onClick={() => remove([company.id], company.name)} aria-label="Delete company"><Trash2 /></Button>
              <Button size="sm" asChild><Link to="/deals/new"><Plus /> New deal</Link></Button>
            </>
          }
        />
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Open pipeline", value: formatCurrency(open.reduce((s, d) => s + d.value, 0), { compact: true }) },
          { label: "Won revenue", value: formatCurrency(won.reduce((s, d) => s + d.value, 0), { compact: true }) },
          { label: "Contacts", value: people.length },
          { label: "Customer MRR", value: customer ? formatCurrency(customer.mrr) : "—" },
        ].map((k) => (
          <Card key={k.label} className="p-4">
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <p className="text-metric mt-1">{k.value}</p>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <Card className="min-w-0">
          <Tabs defaultValue="overview">
            <div className="px-5 pt-2">
              <TabsList variant="line">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="contacts">Contacts <span className="text-xs text-muted-foreground">{people.length}</span></TabsTrigger>
                <TabsTrigger value="deals">Deals <span className="text-xs text-muted-foreground">{companyDeals.length}</span></TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="overview" className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-2">
              <DetailList
                items={[
                  { label: "Industry", value: company.industry },
                  { label: "Employees", value: formatNumber(company.employees) },
                  { label: "Annual revenue", value: formatCurrency(company.annualRevenue) },
                  { label: "Account owner", value: owner?.name },
                  { label: "Created", value: formatDate(company.createdAt) },
                  { label: "Tags", value: <TagList tags={company.tags} max={4} /> },
                ]}
              />
              <div>
                <p className="mb-3 text-xs text-muted-foreground">Open pipeline by stage</p>
                {byStage.length ? (
                  <DonutChart data={byStage} height={150} valueFormatter={(v) => formatCurrency(v, { compact: true })} />
                ) : (
                  <p className="text-sm text-muted-foreground">No open deals.</p>
                )}
              </div>
            </TabsContent>
            <TabsContent value="contacts" className="p-2">
              {people.length ? (
                <ul className="divide-y">
                  {people.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 px-3 py-3">
                      <PersonCell name={contactName(p)} subtitle={p.title} hue={p.avatarHue} href={`/contacts/${p.id}`} />
                      <span className="hidden text-sm text-muted-foreground sm:block">{p.email}</span>
                      <StatusBadge kind="contact" value={p.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState compact icon={Users} title="No contacts" action={<Button size="sm" asChild><Link to="/contacts/new">Add contact</Link></Button>} />
              )}
            </TabsContent>
            <TabsContent value="deals" className="relative overflow-x-auto p-2">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr><th className="px-3 py-2 font-medium">Deal</th><th className="px-3 py-2 font-medium">Stage</th><th className="px-3 py-2 font-medium">Close date</th><th className="px-3 py-2 text-right font-medium">Value</th></tr>
                </thead>
                <tbody>
                  {companyDeals.map((d) => (
                    <tr key={d.id} className="border-t">
                      <td className="px-3 py-2.5"><Link to={`/deals/${d.id}`} className="font-medium hover:text-primary">{d.title.split(" – ")[1] ?? d.title}</Link></td>
                      <td className="px-3 py-2.5"><span className="inline-flex items-center gap-1.5 text-xs"><span className="size-2 rounded-full" style={{ background: stages.get(d.stageId)?.color }} />{stages.get(d.stageId)?.name}</span></td>
                      <td className="px-3 py-2.5 text-muted-foreground">{formatDate(d.expectedCloseDate)}</td>
                      <td className="px-3 py-2.5 text-right font-semibold tabular">{formatCurrency(d.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TabsContent>
            <TabsContent value="activity" className="p-5">
              <ActivityTimeline activities={companyActivity} users={users} />
            </TabsContent>
          </Tabs>
        </Card>

        <div className="space-y-4">
          <ContactInfoCard
            title="Company info"
            items={[
              { icon: <Globe />, label: "Website", value: company.domain, href: `https://${company.domain}` },
              { icon: <Phone />, label: "Phone", value: company.phone, href: `tel:${company.phone}` },
              { icon: <MapPin />, label: "Headquarters", value: `${company.city}, ${company.country}` },
            ]}
          />
          {customer && (
            <Card>
              <CardHeader title="Customer account" action={<StatusBadge kind="customer" value={customer.status} />} />
              <div className="p-5 pt-4">
                <DetailList items={[{ label: "Plan", value: customer.plan }, { label: "MRR", value: formatCurrency(customer.mrr) }, { label: "Renewal", value: formatDate(customer.renewalDate) }]} />
                <Button variant="outline" size="sm" className="mt-4 w-full" asChild><Link to={`/customers/${customer.id}`}>View customer</Link></Button>
              </div>
            </Card>
          )}
        </div>
      </div>
      </FadeIn>
    </>
  );
}
