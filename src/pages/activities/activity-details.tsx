import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Link2, Pencil, Trash2, User } from "lucide-react";
import { toast } from "sonner";
import { DetailCrumbs } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Input, Textarea } from "@/shared/components/ui/input";
import { Field } from "@/shared/components/forms/form-field";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { DetailList, ActivityTimeline } from "@/shared/components/crm/crm-widgets";
import { RecordNotFound, useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { ACTIVITY_TYPE } from "@/shared/constants/status";
import { useCollection, useLookup, useRecord } from "@/shared/hooks/use-data";
import { activityService } from '@/shared/services';
import { formatDateTime, formatRelative } from "@/shared/utils/format";
import { cn } from "@/shared/utils/cn";

export function ActivityDetailsPage() {
  const { id } = useParams();
  const activity = useRecord("activities", id);
  const all = useCollection("activities");
  const users = useLookup("users");
  const [editOpen, setEditOpen] = useState(false);
  const [subject, setSubject] = useState(activity?.subject ?? "");
  const [description, setDescription] = useState(activity?.description ?? "");
  const remove = useDeleteRecords({ entity: "Activity", remove: (ids) => activityService.remove(ids), redirectTo: "/activities/list" });

  if (!activity) return <RecordNotFound entity="Activity" backHref="/activities" />;
  const meta = ACTIVITY_TYPE[activity.type];
  const user = users.get(activity.userId);
  const relatedHref = `/${activity.related.type === "company" ? "companies" : activity.related.type + "s"}/${activity.related.id}`;
  const siblings = all.filter((a) => a.related.id === activity.related.id && a.id !== activity.id).slice(0, 5);

  return (
    <>
      <DetailCrumbs title={activity.subject} items={[{ label: "Activities", href: "/activities" }, { label: activity.subject }]} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <Card className="overflow-hidden">
          <div className="flex items-start gap-4 border-b bg-surface-muted/40 p-6">
            <span className={cn("grid size-12 shrink-0 place-items-center rounded-xl", meta.tone)}><meta.icon className="size-6" /></span>
            <div className="min-w-0 flex-1">
              <Badge variant="neutral">{meta.label}</Badge>
              <h1 className="text-page-title mt-2">{activity.subject}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{formatDateTime(activity.date)} · {formatRelative(activity.date)}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}><Pencil /> Edit</Button>
              <Button variant="outline" size="icon-sm" className="text-danger" onClick={() => remove([activity.id], activity.subject)} aria-label="Delete activity"><Trash2 /></Button>
            </div>
          </div>
          <div className="space-y-6 p-6">
            <div>
              <p className="text-overline">Summary</p>
              <p className="mt-2 text-[15px] leading-relaxed">{activity.description}</p>
            </div>
            <DetailList
              columns={2}
              items={[
                { label: "Logged by", value: user?.name },
                { label: "Related to", value: <Link to={relatedHref} className="hover:text-primary">{activity.related.name}</Link> },
                { label: "Duration", value: activity.durationMin ? `${activity.durationMin} minutes` : "—" },
                { label: "Outcome", value: activity.outcome ? <span className="capitalize">{activity.outcome}</span> : "—" },
              ]}
            />
            <Button variant="ghost" size="sm" asChild><Link to="/activities"><ArrowLeft /> Back to timeline</Link></Button>
          </div>
        </Card>
        <div className="space-y-4">
          <Card className="space-y-3 p-5 text-sm">
            {user && <p className="flex items-center gap-2"><User className="size-4 text-muted-foreground" /><EntityAvatar name={user.name} hue={user.avatarHue} size="xs" />{user.name}</p>}
            <p className="flex items-center gap-2"><Link2 className="size-4 text-muted-foreground" /><Link to={relatedHref} className="truncate hover:text-primary">{activity.related.name}</Link></p>
            <p className="flex items-center gap-2 text-muted-foreground"><Clock className="size-4" />{formatDateTime(activity.date)}</p>
          </Card>
          <Card>
            <CardHeader title="Other activity" description={`With ${activity.related.name}`} />
            <div className="p-5 pt-4"><ActivityTimeline activities={siblings} users={users} showRelated={false} emptyText="No other activity" /></div>
          </Card>
        </div>
      </div>

      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit activity</SheetTitle>
            <SheetDescription>Update the subject or summary.</SheetDescription>
          </SheetHeader>
          <SheetBody className="space-y-4">
            <Field label="Subject"><Input value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
            <Field label="Summary"><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={6} /></Field>
          </SheetBody>
          <SheetFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button onClick={async () => { await activityService.update(activity.id, { subject, description }); setEditOpen(false); toast.success("Activity updated"); }}>Save</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
