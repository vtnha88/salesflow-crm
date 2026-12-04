import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, List, Plus, Search, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { addDays } from "date-fns";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { Switch, Label } from "@/shared/components/ui/primitives";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Field } from "@/shared/components/forms/form-field";
import { CurrencyInput, Combobox } from "@/shared/components/forms/inputs";
import { FadeIn } from "@/shared/components/motion";
import { KanbanBoard } from "@/shared/components/crm/kanban";
import { DealCard } from "@/shared/components/crm/crm-widgets";
import { useCollection, useEntityOptions, useLookup } from "@/shared/hooks/use-data";
import { useDebounced } from "@/shared/hooks/use-misc";
import { dealService } from '@/shared/services';
import { formatCurrency } from "@/shared/utils/format";
import type { Deal } from "@/shared/types";

function QuickAddDeal({ stageId, onClose }: { stageId: string | null; onClose: () => void }) {
  const opts = useEntityOptions();
  const stages = useLookup("stages");
  const [title, setTitle] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [value, setValue] = useState<number | undefined>(15000);
  const stage = stageId ? stages.get(stageId) : undefined;

  const save = async () => {
    await dealService.create({
      title: `${opts.companies.find((c) => c.value === companyId)?.label ?? "New"} – ${title}`,
      companyId,
      contactId: "ct-1",
      ownerId: "u-1",
      value: value ?? 0,
      stageId: stageId!,
      probability: stage?.probability ?? 10,
      status: stageId === "st-won" ? "won" : stageId === "st-lost" ? "lost" : "open",
      priority: "medium",
      source: "Website",
      expectedCloseDate: addDays(new Date(), 30).toISOString(),
      productIds: [],
      description: "",
      tags: [],
    });
    toast.success(`Deal added to ${stage?.name}`);
    setTitle("");
    onClose();
  };

  return (
    <Dialog open={!!stageId} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add deal to {stage?.name}</DialogTitle>
          <DialogDescription>Quick-create a deal. You can add details later.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Field label="Deal name" required><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Annual license" autoFocus /></Field>
          <Field label="Company" required><Combobox value={companyId} onChange={setCompanyId} options={opts.companies} /></Field>
          <Field label="Value"><CurrencyInput value={value} onChange={setValue} /></Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={!title || !companyId}>Add deal</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function PipelineBoardPage() {
  const deals = useCollection("deals");
  const stages = useCollection("stages");
  const users = useCollection("users");
  const userMap = useLookup("users");
  const companies = useLookup("companies");
  const [q, setQ] = useState("");
  const [owner, setOwner] = useState("all");
  const [showClosed, setShowClosed] = useState(true);
  const [addTo, setAddTo] = useState<string | null>(null);
  const query = useDebounced(q);

  const columns = useMemo(
    () =>
      [...stages]
        .sort((a, b) => a.order - b.order)
        .filter((s) => showClosed || (s.id !== "st-won" && s.id !== "st-lost"))
        .map((s) => ({ id: s.id, title: s.name, color: s.color })),
    [stages, showClosed]
  );
  const visible = useMemo(
    () =>
      deals.filter(
        (d) =>
          (owner === "all" || d.ownerId === owner) &&
          (showClosed || d.status === "open") &&
          `${d.title} ${companies.get(d.companyId)?.name ?? ""}`.toLowerCase().includes(query.toLowerCase())
      ),
    [deals, owner, showClosed, query, companies]
  );
  const openTotal = visible.filter((d) => d.status === "open").reduce((s, d) => s + d.value, 0);

  const onMove = (id: string, stageId: string) => {
    const st = stages.find((s) => s.id === stageId)!;
    const deal = deals.find((d) => d.id === id)!;
    dealService.updateNow(id, { stageId, probability: st.probability, status: stageId === "st-won" ? "won" : stageId === "st-lost" ? "lost" : "open" });
    toast.success(`${deal.title.split(" – ")[1] ?? deal.title} → ${st.name}`, {
      action: { label: "Undo", onClick: () => dealService.updateNow(id, { stageId: deal.stageId, probability: deal.probability, status: deal.status }) },
    });
  };

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Sales Pipeline"
          description={`${visible.filter((d) => d.status === "open").length} open deals · ${formatCurrency(openTotal, { compact: true })} in pipeline. Drag cards to move between stages.`}
          breadcrumbs={[{ label: "Pipeline" }]}
          actions={
            <>
              <Button variant="outline" size="sm" asChild><Link to="/deals"><List /> List</Link></Button>
              <Button variant="outline" size="sm" asChild><Link to="/pipeline/analytics"><BarChart3 /> Analytics</Link></Button>
              <Button variant="outline" size="icon-sm" asChild aria-label="Pipeline settings"><Link to="/pipeline/settings"><Settings2 /></Link></Button>
              <Button size="sm" asChild><Link to="/deals/new"><Plus /> New deal</Link></Button>
            </>
          }
        />
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="sm:w-64"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter deals…" leftIcon={<Search />} className="h-8" /></div>
          <Select className="h-8 sm:w-48" value={owner} onValueChange={setOwner} options={[{ value: "all", label: "All owners" }, ...users.map((u) => ({ value: u.id, label: u.name }))]} />
          <div className="flex items-center gap-2 sm:ml-auto">
            <Switch id="closed" checked={showClosed} onCheckedChange={setShowClosed} />
            <Label htmlFor="closed" className="font-normal">Show won & lost</Label>
          </div>
        </div>

        <KanbanBoard<Deal>
        columns={columns}
        items={visible}
        getColumnId={(d) => d.stageId}
        onMove={onMove}
        renderHeader={(col, items) => {
          const total = items.reduce((s, d) => s + d.value, 0);
          const st = stages.find((s) => s.id === col.id);
          return (
            <div>
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  <span className="size-2 rounded-full" style={{ background: col.color }} />
                  {col.title}
                  <span className="rounded-full bg-muted px-1.5 text-xs font-medium text-muted-foreground tabular">{items.length}</span>
                </h3>
                <Button variant="ghost" size="icon-xs" onClick={() => setAddTo(col.id)} aria-label={`Add deal to ${col.title}`}><Plus /></Button>
              </div>
              <p className="mt-0.5 text-xs text-muted-foreground tabular">
                {formatCurrency(total, { compact: true })} · {st?.probability}%
              </p>
              <div className="mt-2 h-0.5 rounded-full" style={{ background: col.color, opacity: 0.6 }} />
            </div>
          );
        }}
        renderCard={(d, dragging) => <DealCard deal={d} companyName={companies.get(d.companyId)?.name} owner={userMap.get(d.ownerId)} dragging={dragging} />}
      />
      </FadeIn>
      <QuickAddDeal stageId={addTo} onClose={() => setAddTo(null)} />
    </>
  );
}
