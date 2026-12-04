import * as React from "react";
import { NavLink } from "react-router-dom";
import { CalendarClock, Download, Printer } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Select } from "@/shared/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Checkbox, Label } from "@/shared/components/ui/primitives";
import { Field } from "@/shared/components/forms/form-field";
import { DateRangePicker, useDateRange } from "@/shared/components/forms/date-pickers";
import { TrendBadge } from "@/shared/components/crm/stat-card";
import { downloadCsv, toCsv } from "@/shared/utils/csv";
import { cn } from "@/shared/utils/cn";

const REPORTS = [
  { href: "/reports/sales", label: "Sales" },
  { href: "/reports/revenue", label: "Revenue" },
  { href: "/reports/leads", label: "Leads" },
  { href: "/reports/conversion", label: "Conversion" },
  { href: "/reports/performance", label: "Performance" },
];

function ScheduleDialog({ open, onOpenChange, title }: { open: boolean; onOpenChange: (v: boolean) => void; title: string }) {
  const [freq, setFreq] = React.useState("weekly");
  const [emails, setEmails] = React.useState("alex.morgan@salesflow.io");
  const [csv, setCsv] = React.useState(true);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule “{title}”</DialogTitle>
          <DialogDescription>Deliver this report by email automatically.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label="Frequency">
            <Select value={freq} onValueChange={setFreq} options={[{ value: "daily", label: "Daily at 8:00 AM" }, { value: "weekly", label: "Weekly on Monday" }, { value: "monthly", label: "Monthly on the 1st" }]} />
          </Field>
          <Field label="Recipients" hint="Separate addresses with commas"><Input value={emails} onChange={(e) => setEmails(e.target.value)} /></Field>
          <div className="flex items-center gap-2"><Checkbox id="att" checked={csv} onCheckedChange={(v) => setCsv(!!v)} /><Label htmlFor="att" className="font-normal">Attach CSV export</Label></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => { onOpenChange(false); toast.success("Report scheduled", { description: `${freq[0]!.toUpperCase() + freq.slice(1)} to ${emails.split(",").length} recipient(s)` }); }}>Schedule</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Shared chrome for every report: tabs, date range, export, schedule, KPI row. */
export function ReportLayout({
  title,
  description,
  kpis,
  exportRows,
  filters,
  children,
}: {
  title: string;
  description: string;
  kpis: { label: string; value: string; change?: number; inverse?: boolean }[];
  exportRows: object[];
  filters?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [range, setRange] = useDateRange(90);
  const [schedule, setSchedule] = React.useState(false);
  const exportCsv = () => {
    const headers = Object.keys(exportRows[0] ?? {});
    downloadCsv(title.toLowerCase().replace(/\s+/g, "-"), toCsv(headers, exportRows.map((r) => headers.map((h) => (r as Record<string, unknown>)[h]))));
    toast.success("Report exported to CSV");
  };
  return (
    <>
      <PageHeader
        title={title}
        description={description}
        breadcrumbs={[{ label: "Reports", href: "/reports/sales" }, { label: title }]}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setSchedule(true)}><CalendarClock /> Schedule</Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}><Printer /> Print</Button>
            <Button size="sm" onClick={exportCsv}><Download /> Export CSV</Button>
          </>
        }
      >
        <nav className="flex gap-1 relative overflow-x-auto border-b no-scrollbar print:hidden">
          {REPORTS.map((r) => (
            <NavLink
              key={r.href}
              to={r.href}
              className={({ isActive }) =>
                cn("relative shrink-0 px-3 pb-2.5 pt-1 text-sm font-medium text-muted-foreground transition hover:text-foreground", isActive && "text-foreground after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full after:bg-primary")
              }
            >
              {r.label}
            </NavLink>
          ))}
        </nav>
      </PageHeader>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <DateRangePicker value={range} onChange={setRange} align="start" />
        {filters}
      </div>

      <Card className="mb-4 grid grid-cols-2 divide-x divide-y overflow-hidden lg:grid-cols-4 lg:divide-y-0">
        {kpis.map((k) => (
          <div key={k.label} className="p-4">
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-xl font-semibold tabular">{k.value}</span>
              {k.change !== undefined && <TrendBadge value={k.change} inverse={k.inverse} />}
            </div>
          </div>
        ))}
      </Card>

      {children}
      <ScheduleDialog open={schedule} onOpenChange={setSchedule} title={title} />
    </>
  );
}
