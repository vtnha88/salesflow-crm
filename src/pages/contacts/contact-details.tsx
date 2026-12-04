import { Link, useParams } from "react-router-dom";
import { Building2, Calendar, Link2, Mail, MapPin, Pencil, Phone, Trash2 } from "lucide-react";
import { DetailCrumbs } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Separator, Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/primitives";
import { FadeIn } from "@/shared/components/motion";
import { CompanyLogo, EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { ActivityTimeline, DealCard, DetailList, NotesPanel } from "@/shared/components/crm/crm-widgets";
import { StatusBadge } from "@/shared/components/crm/badges";
import { TagList } from "@/shared/components/crm/cells";
import { RecordNotFound, useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { LogActivityDialog } from "@/shared/components/crm/log-activity-dialog";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { useCollection, useCurrentUser, useLookup, useRecord } from "@/shared/hooks/use-data";
import { contactService } from '@/shared/services';
import { contactName } from '@/shared/mocks';
import { formatCurrency, formatDate, formatRelative } from "@/shared/utils/format";

export function ContactDetailsPage() {
  const { id } = useParams();
  const contact = useRecord("contacts", id);
  const me = useCurrentUser();
  const companies = useLookup("companies");
  const users = useLookup("users");
  const deals = useCollection("deals");
  const activities = useCollection("activities");
  const meetings = useCollection("meetings");
  const remove = useDeleteRecords({ entity: "Contact", remove: (ids) => contactService.remove(ids), redirectTo: "/contacts" });

  if (!contact) return <RecordNotFound entity="Contact" backHref="/contacts" />;
  const name = contactName(contact);
  const company = companies.get(contact.companyId);
  const owner = users.get(contact.ownerId);
  const contactDeals = deals.filter((d) => d.contactId === contact.id);
  const contactActivity = activities.filter((a) => a.related.id === contact.id || (a.related.type === "deal" && contactDeals.some((d) => d.id === a.related.id)));
  const contactMeetings = meetings.filter((m) => m.contactIds.includes(contact.id));
  const totalDeals = contactDeals.reduce((s, d) => s + d.value, 0);

  return (
    <>
      <DetailCrumbs title={name} items={[{ label: "Contacts", href: "/contacts" }, { label: name }]} />
      <FadeIn delay={0.1} duration={0.5}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
          {/* Left: vertical profile */}
          <div className="space-y-4">
          <Card className="p-6 text-center">
            <EntityAvatar name={name} hue={contact.avatarHue} size="2xl" className="mx-auto" />
            <h1 className="text-page-title mt-4">{name}</h1>
            <p className="text-sm text-muted-foreground">{contact.title}</p>
            <div className="mt-3 flex justify-center gap-2">
              <StatusBadge kind="contact" value={contact.status} />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              <Button variant="outline" size="sm" asChild><a href={`mailto:${contact.email}`}><Mail /> Email</a></Button>
              <Button variant="outline" size="sm" asChild><a href={`tel:${contact.phone}`}><Phone /> Call</a></Button>
              <Button variant="outline" size="sm" asChild><Link to={`/contacts/${contact.id}/edit`}><Pencil /> Edit</Link></Button>
            </div>
            <Separator className="my-5" />
            <ul className="space-y-3 text-left text-sm">
              <li className="flex items-center gap-3"><Mail className="size-4 text-muted-foreground" /><span className="truncate">{contact.email}</span></li>
              <li className="flex items-center gap-3"><Phone className="size-4 text-muted-foreground" />{contact.phone}</li>
              <li className="flex items-center gap-3"><MapPin className="size-4 text-muted-foreground" />{contact.city}, {contact.country}</li>
              <li className="flex items-center gap-3"><Link2 className="size-4 text-muted-foreground" /><a href={`https://${contact.linkedin}`} target="_blank" rel="noreferrer" className="truncate hover:text-primary">{contact.linkedin}</a></li>
              <li className="flex items-center gap-3"><Calendar className="size-4 text-muted-foreground" />Added {formatDate(contact.createdAt)}</li>
            </ul>
          </Card>

          {company && (
            <Card>
              <CardHeader title="Company" />
              <Link to={`/companies/${company.id}`} className="group m-5 mt-4 flex items-center gap-3 rounded-lg border p-3 transition hover:bg-surface-muted">
                <CompanyLogo name={company.name} hue={company.hue} size="lg" />
                <span className="min-w-0">
                  <span className="block truncate font-medium group-hover:text-primary">{company.name}</span>
                  <span className="block text-xs text-muted-foreground">{company.industry} · {company.employees.toLocaleString()} employees</span>
                </span>
              </Link>
            </Card>
          )}

          <Card>
            <CardHeader title="Details" />
            <div className="p-5 pt-4">
              <DetailList
                items={[
                  { label: "Owner", value: owner?.name },
                  { label: "Source", value: contact.source },
                  { label: "Last contacted", value: formatRelative(contact.lastContactedAt) },
                  { label: "Tags", value: <TagList tags={contact.tags} max={4} /> },
                ]}
              />
            </div>
          </Card>
          <Button variant="outline" className="w-full text-danger" onClick={() => remove([contact.id], name)}>
            <Trash2 /> Delete contact
          </Button>
        </div>

        {/* Right: engagement */}
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Card className="p-4"><p className="text-xs text-muted-foreground">Open deals</p><p className="text-metric mt-1">{contactDeals.filter((d) => d.status === "open").length}</p></Card>
            <Card className="p-4"><p className="text-xs text-muted-foreground">Total deal value</p><p className="text-metric mt-1">{formatCurrency(totalDeals, { compact: true })}</p></Card>
            <Card className="p-4"><p className="text-xs text-muted-foreground">Meetings</p><p className="text-metric mt-1">{contactMeetings.length}</p></Card>
          </div>
          <Card>
            <Tabs defaultValue="activity">
              <div className="flex items-center justify-between gap-2 px-5 pt-2">
                <TabsList variant="line" className="w-auto border-0">
                  <TabsTrigger value="activity">Activity</TabsTrigger>
                  <TabsTrigger value="deals">Deals</TabsTrigger>
                  <TabsTrigger value="meetings">Meetings</TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                </TabsList>
                <LogActivityDialog related={{ type: "contact", id: contact.id, name }} />
              </div>
              <Separator />
              <TabsContent value="activity" className="p-5">
                <ActivityTimeline activities={contactActivity} users={users} />
              </TabsContent>
              <TabsContent value="deals" className="p-5">
                {contactDeals.length ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {contactDeals.map((d) => <DealCard key={d.id} deal={d} companyName={company?.name} owner={users.get(d.ownerId)} />)}
                  </div>
                ) : (
                  <EmptyState compact title="No deals yet" action={<Button size="sm" asChild><Link to="/deals/new">Create deal</Link></Button>} />
                )}
              </TabsContent>
              <TabsContent value="meetings" className="p-5">
                {contactMeetings.length ? (
                  <ul className="divide-y">
                    {contactMeetings.map((m) => (
                      <li key={m.id}>
                        <Link to={`/calendar/meetings/${m.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-primary">
                          <span className="font-medium">{m.title}</span>
                          <span className="text-sm text-muted-foreground">{formatDate(m.start, "MMM d, h:mm a")}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState compact icon={Building2} title="No meetings scheduled" />
                )}
              </TabsContent>
              <TabsContent value="notes" className="p-5">
                <NotesPanel author={{ name: me.name, hue: me.avatarHue }} />
              </TabsContent>
            </Tabs>
          </Card>
        </div>
        </div>
      </FadeIn>
    </>
  );
}
