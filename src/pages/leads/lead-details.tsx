import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Briefcase, Building2, Calendar, Globe, Mail, MapPin, Pencil, Phone, Repeat, Tag, Trash2, Zap } from "lucide-react";
import { toast } from "sonner";
import { FadeIn } from "@/shared/components/motion";
import { DetailCrumbs } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/primitives";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { Field } from "@/shared/components/forms/form-field";
import { CurrencyInput } from "@/shared/components/forms/inputs";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { ActivityTimeline, ContactInfoCard, DetailList, NotesPanel, ProfileHeader, TaskCard } from "@/shared/components/crm/crm-widgets";
import { StatusBadge } from "@/shared/components/crm/badges";
import { RecordNotFound, useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { LogActivityDialog } from "@/shared/components/crm/log-activity-dialog";
import { ProgressRing } from "@/shared/components/charts/charts";
import { LEAD_STATUS, toOptions } from "@/shared/constants/status";
import { useCollection, useCurrentUser, useEntityOptions, useLookup, useRecord } from "@/shared/hooks/use-data";
import { dealService, leadService } from '@/shared/services';
import { formatCurrency, formatDate, formatRelative } from "@/shared/utils/format";
import type { LeadStatus } from "@/shared/types";
import { addDays } from "date-fns";

function ConvertDialog({ open, onOpenChange, leadId }: { open: boolean; onOpenChange: (v: boolean) => void; leadId: string }) {
  const lead = useRecord("leads", leadId)!;
  const opts = useEntityOptions();
  const navigate = useNavigate();
  const [title, setTitle] = useState(`${lead.companyName} – New Opportunity`);
  const [value, setValue] = useState<number | undefined>(lead.estimatedValue);
  const [stageId, setStageId] = useState("st-qualified");
  const [saving, setSaving] = useState(false);

  const convert = async () => {
    setSaving(true);
    const deal = await dealService.create({
      title,
      value: value ?? 0,
      stageId,
      probability: 25,
      status: "open",
      priority: lead.score > 75 ? "high" : "medium",
      source: lead.source,
      companyId: "co-1",
      contactId: "ct-1",
      ownerId: lead.ownerId,
      expectedCloseDate: addDays(new Date(), 45).toISOString(),
      productIds: [],
      description: lead.notes,
      tags: lead.tags,
    });
    await leadService.update(lead.id, { status: "converted" });
    setSaving(false);
    onOpenChange(false);
    toast.success("Lead converted to deal", { action: { label: "Open deal", onClick: () => navigate(`/deals/${deal.id}`) } });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Convert to deal</DialogTitle>
          <DialogDescription>Create an opportunity from {lead.name}. The lead will be marked as converted.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label="Deal name" required>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Value">
              <CurrencyInput value={value} onChange={setValue} />
            </Field>
            <Field label="Stage">
              <Select value={stageId} onValueChange={setStageId} options={opts.stages.filter((s) => !["st-won", "st-lost"].includes(s.value))} />
            </Field>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={convert} loading={saving} disabled={!title}>Convert</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function LeadDetailsPage() {
  const { id } = useParams();
  const lead = useRecord("leads", id);
  const me = useCurrentUser();
  const users = useLookup("users");
  const activities = useCollection("activities");
  const tasks = useCollection("tasks");
  const [convertOpen, setConvertOpen] = useState(false);
  const remove = useDeleteRecords({ entity: "Lead", remove: (ids) => leadService.remove(ids), redirectTo: "/leads" });

  if (!lead) return <RecordNotFound entity="Lead" backHref="/leads" />;
  const owner = users.get(lead.ownerId);
  const related = activities.filter((a) => a.related.id === lead.id);
  const relatedTasks = tasks.filter((t) => t.related?.id === lead.id);
  const ref = { type: "lead" as const, id: lead.id, name: lead.name };

  return (
    <>
      <DetailCrumbs title={lead.name} items={[{ label: "Leads", href: "/leads" }, { label: lead.name }]} />
      <FadeIn delay={0.1} duration={0.5}>
        <ProfileHeader
          avatar={<EntityAvatar name={lead.name} hue={lead.avatarHue} size="2xl" />}
          title={lead.name}
          badges={<StatusBadge kind="lead" value={lead.status} />}
          subtitle={`${lead.title} at ${lead.companyName}`}
          meta={[
            { icon: <MapPin />, label: `${lead.city}, ${lead.country}` },
            { icon: <Globe />, label: lead.source },
            { icon: <Calendar />, label: `Created ${formatDate(lead.createdAt)}` },
          ]}
          actions={
            <>
              <LogActivityDialog related={ref} />
              <Button variant="outline" size="sm" asChild>
                <Link to={`/leads/${lead.id}/edit`}><Pencil /> Edit</Link>
              </Button>
              <Button variant="outline" size="sm" className="text-danger" onClick={() => remove([lead.id], lead.name)}>
                <Trash2 />
              </Button>
              <Button size="sm" onClick={() => setConvertOpen(true)} disabled={lead.status === "converted"}>
                <Repeat /> {lead.status === "converted" ? "Converted" : "Convert to deal"}
              </Button>
            </>
          }
        />
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-4">
          {/* Status stepper */}
          <Card className="p-4">
            <div className="flex gap-1 relative overflow-x-auto no-scrollbar">
              {(["new", "contacted", "qualified", "proposal", "converted"] as LeadStatus[]).map((s, i, arr) => {
                const idx = arr.indexOf(lead.status);
                const active = idx >= i || lead.status === "converted";
                return (
                  <button
                    key={s}
                    onClick={() => leadService.update(lead.id, { status: s }).then(() => toast.success(`Status: ${LEAD_STATUS[s].label}`))}
                    className={`relative h-9 min-w-28 flex-1 text-xs font-medium transition [clip-path:polygon(0_0,calc(100%-10px)_0,100%_50%,calc(100%-10px)_100%,0_100%,10px_50%)] first:[clip-path:polygon(0_0,calc(100%-10px)_0,100%_50%,calc(100%-10px)_100%,0_100%)] ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"}`}
                  >
                    {LEAD_STATUS[s].label}
                  </button>
                );
              })}
            </div>
          </Card>

          <Card>
            <Tabs defaultValue="overview">
              <div className="px-5 pt-2">
                <TabsList variant="line">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="activity">Activity <span className="text-xs text-muted-foreground">{related.length}</span></TabsTrigger>
                  <TabsTrigger value="notes">Notes</TabsTrigger>
                  <TabsTrigger value="tasks">Tasks <span className="text-xs text-muted-foreground">{relatedTasks.length}</span></TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="overview" className="space-y-6 p-5">
                <DetailList
                  columns={2}
                  items={[
                    { label: "Full name", value: lead.name },
                    { label: "Job title", value: lead.title },
                    { label: "Company", value: lead.companyName },
                    { label: "Industry", value: lead.industry },
                    { label: "Email", value: lead.email, copy: lead.email },
                    { label: "Phone", value: lead.phone, copy: lead.phone },
                    { label: "Source", value: lead.source },
                    { label: "Estimated value", value: formatCurrency(lead.estimatedValue) },
                    { label: "Last activity", value: formatRelative(lead.lastActivityAt) },
                    { label: "Tags", value: lead.tags.length ? lead.tags.join(", ") : "—" },
                  ]}
                />
                <div>
                  <p className="text-xs text-muted-foreground">Notes</p>
                  <p className="mt-1 text-sm leading-relaxed">{lead.notes || "—"}</p>
                </div>
              </TabsContent>
              <TabsContent value="activity" className="p-5">
                <ActivityTimeline activities={related} users={users} showRelated={false} />
              </TabsContent>
              <TabsContent value="notes" className="p-5">
                <NotesPanel
                  author={{ name: me.name, hue: me.avatarHue }}
                  initialNotes={[{ id: "seed", body: lead.notes, author: owner?.name ?? me.name, hue: owner?.avatarHue ?? 0, createdAt: lead.createdAt, pinned: true }]}
                />
              </TabsContent>
              <TabsContent value="tasks" className="space-y-2.5 p-5">
                {relatedTasks.length ? (
                  relatedTasks.map((t) => <TaskCard key={t.id} task={t} assignee={users.get(t.assigneeId)} />)
                ) : (
                  <div className="py-8 text-center text-sm text-muted-foreground">
                    No tasks yet. <Link to="/tasks/new" className="text-primary hover:underline">Create a task</Link>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Lead score" description="Based on fit and engagement" />
            <div className="flex items-center gap-5 p-5">
              <ProgressRing value={lead.score} size={96} stroke={9} label={lead.score} color={lead.score >= 75 ? "var(--success)" : lead.score >= 45 ? "var(--warning)" : "var(--danger)"} />
              <ul className="flex-1 space-y-2 text-xs">
                <li className="flex justify-between"><span className="text-muted-foreground">Company fit</span><b>{Math.min(40, Math.round(lead.score * 0.4))}/40</b></li>
                <li className="flex justify-between"><span className="text-muted-foreground">Engagement</span><b>{Math.min(35, Math.round(lead.score * 0.35))}/35</b></li>
                <li className="flex justify-between"><span className="text-muted-foreground">Intent</span><b>{Math.min(25, Math.round(lead.score * 0.25))}/25</b></li>
              </ul>
            </div>
          </Card>
          <ContactInfoCard
            items={[
              { icon: <Mail />, label: "Email", value: lead.email, href: `mailto:${lead.email}` },
              { icon: <Phone />, label: "Phone", value: lead.phone, href: `tel:${lead.phone}` },
              { icon: <Building2 />, label: "Company", value: lead.companyName },
              { icon: <Briefcase />, label: "Industry", value: lead.industry },
              { icon: <Tag />, label: "Status", value: LEAD_STATUS[lead.status].label },
            ]}
          />
          <Card>
            <CardHeader title="Owner" />
            <div className="space-y-3 p-5 pt-4">
              {owner && (
                <div className="flex items-center gap-3">
                  <EntityAvatar name={owner.name} hue={owner.avatarHue} size="lg" />
                  <div>
                    <p className="text-sm font-medium">{owner.name}</p>
                    <p className="text-xs text-muted-foreground">{owner.title}</p>
                  </div>
                </div>
              )}
              <Select
                value={lead.ownerId}
                onValueChange={(v) => leadService.update(lead.id, { ownerId: v }).then(() => toast.success("Owner updated"))}
                options={[...users.values()].map((u) => ({ value: u.id, label: u.name }))}
              />
              <Select
                value={lead.status}
                onValueChange={(v) => leadService.update(lead.id, { status: v as LeadStatus }).then(() => toast.success("Status updated"))}
                options={toOptions(LEAD_STATUS)}
              />
            </div>
          </Card>
          <Card className="border-primary/25 bg-primary-soft/40 p-5">
            <div className="flex items-start gap-3">
              <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground"><Zap className="size-4" /></span>
              <div>
                <p className="text-sm font-semibold">Suggested next step</p>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  {lead.score >= 70 ? "High intent – schedule a demo within 48 hours." : "Send a case study relevant to " + lead.industry + " to increase engagement."}
                </p>
              </div>
            </div>
          </Card>
        </div>
        </div>
      </FadeIn>
      {lead.status !== "converted" && <ConvertDialog open={convertOpen} onOpenChange={setConvertOpen} leadId={lead.id} />}
    </>
  );
}
