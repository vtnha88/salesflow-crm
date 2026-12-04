import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, Clock, Copy, Handshake, MapPin, Pencil, Trash2, Video } from "lucide-react";
import { differenceInMinutes, format, parseISO } from "date-fns";
import { toast } from "sonner";
import { DetailCrumbs } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Checkbox } from "@/shared/components/ui/primitives";
import { EntityAvatar, CompanyLogo } from "@/shared/components/crm/entity-avatar";
import { NotesPanel } from "@/shared/components/crm/crm-widgets";
import { RecordNotFound, useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { MEETING_TYPE } from "@/shared/constants/status";
import { useCurrentUser, useLookup, useRecord } from "@/shared/hooks/use-data";
import { meetingService } from '@/shared/services';
import { contactName } from '@/shared/mocks';
import { formatCurrency } from "@/shared/utils/format";
import { cn } from "@/shared/utils/cn";
import { EventDialog } from "./event-dialog";

export function MeetingDetailsPage() {
  const { id } = useParams();
  const meeting = useRecord("meetings", id);
  const me = useCurrentUser();
  const users = useLookup("users");
  const contacts = useLookup("contacts");
  const deals = useLookup("deals");
  const companies = useLookup("companies");
  const [editOpen, setEditOpen] = useState(false);
  const [checked, setChecked] = useState<number[]>([]);
  const [rsvp, setRsvp] = useState<"yes" | "maybe" | "no" | null>(null);
  const remove = useDeleteRecords({ entity: "Event", remove: (ids) => meetingService.remove(ids), redirectTo: "/calendar" });

  if (!meeting) return <RecordNotFound entity="Meeting" backHref="/calendar" />;
  const meta = MEETING_TYPE[meeting.type];
  const start = parseISO(meeting.start);
  const duration = differenceInMinutes(parseISO(meeting.end), start);
  const deal = meeting.dealId ? deals.get(meeting.dealId) : undefined;
  const company = deal ? companies.get(deal.companyId) : undefined;
  const organizer = users.get(meeting.organizerId);

  return (
    <>
      <DetailCrumbs title={meeting.title} items={[{ label: "Calendar", href: `/calendar?date=${format(start, "yyyy-MM-dd")}` }, { label: meeting.title }]} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-4">
          <Card className="overflow-hidden">
            <div className={cn("h-1.5", meta.dot)} />
            <div className="p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-4">
                  <div className="w-16 shrink-0 overflow-hidden rounded-xl border text-center">
                    <p className="bg-danger py-0.5 text-[11px] font-semibold uppercase text-white">{format(start, "MMM")}</p>
                    <p className="py-1.5 text-2xl font-semibold tabular">{format(start, "d")}</p>
                  </div>
                  <div>
                    <Badge className={cn("border", meta.className)}>{meta.label}</Badge>
                    <h1 className="text-page-title mt-1.5">{meeting.title}</h1>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1.5"><CalendarDays className="size-4" />{format(start, "EEEE, MMMM d, yyyy")}</span>
                      <span className="flex items-center gap-1.5"><Clock className="size-4" />{format(start, "h:mm a")} – {format(parseISO(meeting.end), "h:mm a")} ({duration} min)</span>
                      <span className="flex items-center gap-1.5"><MapPin className="size-4" />{meeting.location}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}><Pencil /> Edit</Button>
                  <Button variant="outline" size="icon-sm" className="text-danger" onClick={() => remove([meeting.id], meeting.title)} aria-label="Delete event"><Trash2 /></Button>
                </div>
              </div>

              {meeting.videoLink && (
                <div className="mt-6 flex flex-col gap-3 rounded-xl border bg-surface-muted/50 p-4 sm:flex-row sm:items-center">
                  <span className="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground"><Video className="size-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">Video conference</p>
                    <p className="truncate text-xs text-muted-foreground">{meeting.videoLink}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => { navigator.clipboard?.writeText(meeting.videoLink!); toast.success("Link copied"); }}><Copy /> Copy</Button>
                    <Button size="sm" asChild><a href={meeting.videoLink} target="_blank" rel="noreferrer">Join meeting</a></Button>
                  </div>
                </div>
              )}

              <div className="mt-6">
                <p className="text-overline">Description</p>
                <p className="mt-2 text-sm leading-relaxed">{meeting.description}</p>
              </div>
            </div>
          </Card>

          {meeting.agenda.length > 0 && (
            <Card>
              <CardHeader title="Agenda" description={`${checked.length}/${meeting.agenda.length} covered`} />
              <ol className="space-y-1 p-5 pt-4">
                {meeting.agenda.map((a, i) => (
                  <li key={i} className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-surface-muted">
                    <Checkbox id={`ag-${i}`} checked={checked.includes(i)} onCheckedChange={(v) => setChecked((c) => (v ? [...c, i] : c.filter((x) => x !== i)))} />
                    <label htmlFor={`ag-${i}`} className={cn("text-sm", checked.includes(i) && "text-muted-foreground line-through")}>
                      <span className="mr-2 text-muted-foreground tabular">{i + 1}.</span>{a}
                    </label>
                  </li>
                ))}
              </ol>
            </Card>
          )}

          <Card>
            <CardHeader title="Meeting notes" />
            <div className="p-5 pt-4"><NotesPanel author={{ name: me.name, hue: me.avatarHue }} /></div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-sm font-medium">Going?</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(["yes", "maybe", "no"] as const).map((r) => (
                <Button key={r} size="sm" variant={rsvp === r ? "default" : "outline"} onClick={() => { setRsvp(r); toast.success(`RSVP: ${r}`); }} className="capitalize">{r}</Button>
              ))}
            </div>
          </Card>
          <Card>
            <CardHeader title="Participants" description={`${meeting.attendeeIds.length + meeting.contactIds.length} people`} />
            <ul className="space-y-3 p-5 pt-4">
              {organizer && (
                <li className="flex items-center gap-3">
                  <EntityAvatar name={organizer.name} hue={organizer.avatarHue} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{organizer.name}</span><span className="text-xs text-muted-foreground">Organizer</span></span>
                </li>
              )}
              {meeting.attendeeIds.filter((a) => a !== meeting.organizerId).map((uid) => {
                const u = users.get(uid);
                return u ? (
                  <li key={uid} className="flex items-center gap-3">
                    <EntityAvatar name={u.name} hue={u.avatarHue} />
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{u.name}</span><span className="text-xs text-muted-foreground">{u.title}</span></span>
                  </li>
                ) : null;
              })}
              {meeting.contactIds.map((cid) => {
                const c = contacts.get(cid);
                return c ? (
                  <li key={cid}>
                    <Link to={`/contacts/${c.id}`} className="flex items-center gap-3">
                      <EntityAvatar name={contactName(c)} hue={c.avatarHue} />
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium hover:text-primary">{contactName(c)}</span><span className="text-xs text-muted-foreground">External · {c.title}</span></span>
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </Card>
          {deal && (
            <Card>
              <CardHeader title="Related deal" action={<Handshake className="size-4 text-muted-foreground" />} />
              <Link to={`/deals/${deal.id}`} className="group m-5 mt-4 flex items-center gap-3 rounded-lg border p-3 hover:bg-surface-muted">
                {company && <CompanyLogo name={company.name} hue={company.hue} />}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium group-hover:text-primary">{deal.title}</span>
                  <span className="text-xs text-muted-foreground tabular">{formatCurrency(deal.value)}</span>
                </span>
              </Link>
            </Card>
          )}
        </div>
      </div>
      <EventDialog open={editOpen} onOpenChange={setEditOpen} meeting={meeting} />
    </>
  );
}
