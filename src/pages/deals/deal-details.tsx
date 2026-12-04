import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, Check, CircleDollarSign, Pencil, Percent, ThumbsDown, Trash2, Trophy } from "lucide-react";
import { differenceInDays, parseISO } from "date-fns";
import { toast } from "sonner";
import { FadeIn } from "@/shared/components/motion";
import { DetailCrumbs } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger, Tooltip } from "@/shared/components/ui/primitives";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Select } from "@/shared/components/ui/select";
import { Textarea } from "@/shared/components/ui/input";
import { Field } from "@/shared/components/forms/form-field";
import { CompanyLogo, EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { ActivityTimeline, DetailList, NotesPanel, TaskCard } from "@/shared/components/crm/crm-widgets";
import { PriorityBadge, StatusBadge } from "@/shared/components/crm/badges";
import { TagList } from "@/shared/components/crm/cells";
import { RecordNotFound, useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { LogActivityDialog } from "@/shared/components/crm/log-activity-dialog";
import { useCollection, useCurrentUser, useLookup, useRecord } from "@/shared/hooks/use-data";
import { dealService } from '@/shared/services';
import { contactName } from '@/shared/mocks';
import { formatCurrency, formatDate } from "@/shared/utils/format";
import { BILLING_CYCLE } from "@/shared/constants/status";
import { cn } from "@/shared/utils/cn";

const LOST_REASONS = ["Budget constraints", "Chose competitor", "No decision", "Timing", "Missing features"].map((r) => ({ value: r, label: r }));

export function DealDetailsPage() {
  const { id } = useParams();
  const deal = useRecord("deals", id);
  const me = useCurrentUser();
  const stages = useCollection("stages");
  const companies = useLookup("companies");
  const contacts = useLookup("contacts");
  const users = useLookup("users");
  const products = useLookup("products");
  const activities = useCollection("activities");
  const tasks = useCollection("tasks");
  const [lostOpen, setLostOpen] = useState(false);
  const [lostReason, setLostReason] = useState("Budget constraints");
  const [lostNote, setLostNote] = useState("");
  const remove = useDeleteRecords({ entity: "Deal", remove: (ids) => dealService.remove(ids), redirectTo: "/deals" });

  if (!deal) return <RecordNotFound entity="Deal" backHref="/deals" />;
  const ordered = [...stages].sort((a, b) => a.order - b.order);
  const openStages = ordered.filter((s) => s.id !== "st-won" && s.id !== "st-lost");
  const current = stages.find((s) => s.id === deal.stageId);
  const company = companies.get(deal.companyId);
  const contact = contacts.get(deal.contactId);
  const owner = users.get(deal.ownerId);
  const lineItems = deal.productIds.map((pid) => products.get(pid)).filter(Boolean);
  const dealActivity = activities.filter((a) => a.related.id === deal.id);
  const dealTasks = tasks.filter((t) => t.related?.id === deal.id);
  const daysLeft = differenceInDays(parseISO(deal.expectedCloseDate), new Date());
  const currentIdx = openStages.findIndex((s) => s.id === deal.stageId);

  const setStage = async (stageId: string) => {
    const st = stages.find((s) => s.id === stageId)!;
    await dealService.update(deal.id, { stageId, probability: st.probability, status: stageId === "st-won" ? "won" : stageId === "st-lost" ? "lost" : "open" });
    toast.success(`Moved to ${st.name}`);
  };

  return (
    <>
      <DetailCrumbs title={deal.title} items={[{ label: "Deals", href: "/deals" }, { label: deal.title }]} />

      <FadeIn delay={0.1} duration={0.5}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-page-title">{deal.title}</h1>
              <StatusBadge kind="deal" value={deal.status} />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {company && (
                <Link to={`/companies/${company.id}`} className="flex items-center gap-1.5 hover:text-primary">
                  <CompanyLogo name={company.name} hue={company.hue} size="xs" className="size-5 rounded text-[9px]" /> {company.name}
                </Link>
              )}
              <span className="flex items-center gap-1.5"><CalendarDays className="size-4" /> Close {formatDate(deal.expectedCloseDate)}</span>
              <PriorityBadge priority={deal.priority} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <LogActivityDialog related={{ type: "deal", id: deal.id, name: deal.title }} />
            <Button variant="outline" size="sm" asChild><Link to={`/deals/${deal.id}/edit`}><Pencil /> Edit</Link></Button>
            <Button variant="outline" size="sm" className="text-danger" onClick={() => remove([deal.id], deal.title)} aria-label="Delete deal"><Trash2 /></Button>
            {deal.status === "open" && (
              <>
                <Button variant="outline" size="sm" onClick={() => setLostOpen(true)}><ThumbsDown /> Lost</Button>
                <Button size="sm" className="bg-success hover:bg-success/90" onClick={() => setStage("st-won")}><Trophy /> Won</Button>
              </>
            )}
            {deal.status !== "open" && <Button size="sm" variant="outline" onClick={() => setStage("st-negotiation")}>Reopen</Button>}
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        {/* Stage path */}
        <Card className="mt-5 p-2">
        <div className="flex gap-1 relative overflow-x-auto no-scrollbar">
          {openStages.map((s, i) => {
            const done = deal.status === "won" || i < currentIdx;
            const active = s.id === deal.stageId;
            return (
              <Tooltip key={s.id} content={`${s.name} · ${s.probability}%`}>
                <button
                  onClick={() => setStage(s.id)}
                  className={cn(
                    "flex h-10 min-w-32 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition",
                    active ? "bg-primary text-primary-foreground shadow-xs" : done ? "bg-primary-soft text-primary" : "bg-muted/60 text-muted-foreground hover:bg-accent"
                  )}
                >
                  {done && !active && <Check className="size-3.5" />}
                  {s.name}
                </button>
              </Tooltip>
            );
          })}
        </div>
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-3 p-4">
          <span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary"><CircleDollarSign className="size-5" /></span>
          <div><p className="text-xs text-muted-foreground">Deal value</p><p className="text-lg font-semibold tabular">{formatCurrency(deal.value)}</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="grid size-10 place-items-center rounded-lg bg-info-soft text-info"><Percent className="size-5" /></span>
          <div><p className="text-xs text-muted-foreground">Weighted ({deal.probability}%)</p><p className="text-lg font-semibold tabular">{formatCurrency((deal.value * deal.probability) / 100)}</p></div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className={cn("grid size-10 place-items-center rounded-lg", daysLeft < 0 && deal.status === "open" ? "bg-danger-soft text-danger" : "bg-success-soft text-success")}><CalendarDays className="size-5" /></span>
          <div>
            <p className="text-xs text-muted-foreground">{deal.status === "open" ? "Days to close" : "Closed"}</p>
            <p className="text-lg font-semibold tabular">{deal.status === "open" ? (daysLeft < 0 ? `${-daysLeft} overdue` : daysLeft) : current?.name}</p>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <Card className="min-w-0">
          <Tabs defaultValue="overview">
            <div className="px-5 pt-2">
              <TabsList variant="line">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="products">Products <span className="text-xs text-muted-foreground">{lineItems.length}</span></TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="tasks">Tasks</TabsTrigger>
                <TabsTrigger value="notes">Notes</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="overview" className="space-y-6 p-5">
              <div>
                <p className="text-xs text-muted-foreground">Description</p>
                <div className="mt-1 text-sm leading-relaxed [&_ul]:list-disc [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: deal.description || "—" }} />
              </div>
              <DetailList
                columns={2}
                items={[
                  { label: "Stage", value: current?.name },
                  { label: "Source", value: deal.source },
                  { label: "Created", value: formatDate(deal.createdAt) },
                  { label: "Expected close", value: formatDate(deal.expectedCloseDate) },
                  { label: "Tags", value: <TagList tags={deal.tags} max={4} /> },
                  ...(deal.lostReason ? [{ label: "Lost reason", value: deal.lostReason }] : []),
                ]}
              />
            </TabsContent>
            <TabsContent value="products" className="relative overflow-x-auto p-2">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground">
                  <tr><th className="px-3 py-2 font-medium">Product</th><th className="px-3 py-2 font-medium">Billing</th><th className="px-3 py-2 text-right font-medium">Unit price</th></tr>
                </thead>
                <tbody>
                  {lineItems.map((p) => (
                    <tr key={p!.id} className="border-t">
                      <td className="px-3 py-2.5"><Link to={`/products/${p!.id}`} className="font-medium hover:text-primary">{p!.name}</Link><p className="text-xs text-muted-foreground">{p!.sku}</p></td>
                      <td className="px-3 py-2.5 text-muted-foreground">{BILLING_CYCLE[p!.billing]}</td>
                      <td className="px-3 py-2.5 text-right font-medium tabular">{formatCurrency(p!.price)}</td>
                    </tr>
                  ))}
                  {!lineItems.length && <tr><td colSpan={3} className="px-3 py-8 text-center text-muted-foreground">No products attached</td></tr>}
                </tbody>
              </table>
            </TabsContent>
            <TabsContent value="activity" className="p-5"><ActivityTimeline activities={dealActivity} users={users} showRelated={false} /></TabsContent>
            <TabsContent value="tasks" className="space-y-2.5 p-5">
              {dealTasks.length ? dealTasks.map((t) => <TaskCard key={t.id} task={t} assignee={users.get(t.assigneeId)} />) : <p className="py-6 text-center text-sm text-muted-foreground">No tasks linked to this deal.</p>}
            </TabsContent>
            <TabsContent value="notes" className="p-5"><NotesPanel author={{ name: me.name, hue: me.avatarHue }} /></TabsContent>
          </Tabs>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader title="People" />
            <div className="space-y-4 p-5 pt-4">
              {contact && (
                <Link to={`/contacts/${contact.id}`} className="flex items-center gap-3 rounded-lg p-1 hover:bg-surface-muted">
                  <EntityAvatar name={contactName(contact)} hue={contact.avatarHue} size="lg" />
                  <div className="min-w-0"><p className="text-xs text-muted-foreground">Primary contact</p><p className="truncate text-sm font-medium">{contactName(contact)}</p><p className="truncate text-xs text-muted-foreground">{contact.title}</p></div>
                </Link>
              )}
              {owner && (
                <Link to={`/team/${owner.id}`} className="flex items-center gap-3 rounded-lg p-1 hover:bg-surface-muted">
                  <EntityAvatar name={owner.name} hue={owner.avatarHue} size="lg" />
                  <div className="min-w-0"><p className="text-xs text-muted-foreground">Deal owner</p><p className="truncate text-sm font-medium">{owner.name}</p><p className="truncate text-xs text-muted-foreground">{owner.title}</p></div>
                </Link>
              )}
            </div>
          </Card>
          <Card>
            <CardHeader title="Quick update" />
            <div className="space-y-3 p-5 pt-4">
              <Field label="Stage"><Select value={deal.stageId} onValueChange={setStage} options={ordered.map((s) => ({ value: s.id, label: s.name }))} /></Field>
              <Field label="Owner">
                <Select value={deal.ownerId} onValueChange={(v) => dealService.update(deal.id, { ownerId: v }).then(() => toast.success("Owner updated"))} options={[...users.values()].map((u) => ({ value: u.id, label: u.name }))} />
              </Field>
            </div>
          </Card>
        </div>
      </div>
      </FadeIn>

      <Dialog open={lostOpen} onOpenChange={setLostOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark deal as lost</DialogTitle>
            <DialogDescription>Capturing the reason helps improve future win rates.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Field label="Reason"><Select value={lostReason} onValueChange={setLostReason} options={LOST_REASONS} /></Field>
            <Field label="Notes"><Textarea value={lostNote} onChange={(e) => setLostNote(e.target.value)} placeholder="Optional details" /></Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLostOpen(false)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={async () => {
                await dealService.update(deal.id, { stageId: "st-lost", status: "lost", probability: 0, lostReason });
                setLostOpen(false);
                toast.info("Deal marked as lost");
              }}
            >
              Mark as lost
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
