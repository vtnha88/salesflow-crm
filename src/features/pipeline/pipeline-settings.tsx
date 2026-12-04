import { useState } from "react";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Lock, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Switch, Label, Tooltip } from "@/shared/components/ui/primitives";
import { Select } from "@/shared/components/ui/select";
import { Field } from "@/shared/components/forms/form-field";
import { confirm } from "@/shared/components/ui/confirm-dialog";
import { useCollection } from "@/shared/hooks/use-data";
import { stageService, newId } from '@/shared/services';
import { useDataStore } from "@/shared/stores/data-store";
import { seedData } from '@/shared/mocks';
import type { PipelineStage } from "@/shared/types";

const COLORS = ["#8b8fa3", "#6366f1", "#0ea5e9", "#f59e0b", "#a855f7", "#10b981", "#ef4444", "#ec4899", "#14b8a6"];
const LOCKED = new Set(["st-won", "st-lost"]);

function StageRow({ stage, dealCount, onChange, onDelete }: { stage: PipelineStage; dealCount: number; onChange: (p: Partial<PipelineStage>) => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: stage.id, disabled: LOCKED.has(stage.id) });
  const locked = LOCKED.has(stage.id);
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`grid items-center gap-3 rounded-lg border bg-card p-3 sm:grid-cols-[24px_28px_1fr_120px_120px_70px_36px] ${isDragging ? "z-10 shadow-pop" : ""}`}
    >
      <button className="hidden cursor-grab text-muted-foreground disabled:cursor-not-allowed disabled:opacity-30 sm:block" {...attributes} {...listeners} disabled={locked} aria-label="Drag to reorder">
        {locked ? <Lock className="size-4" /> : <GripVertical className="size-4" />}
      </button>
      <div className="relative">
        <input type="color" value={stage.color} onChange={(e) => onChange({ color: e.target.value })} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Stage color" />
        <span className="block size-7 rounded-md border" style={{ background: stage.color }} />
      </div>
      <Input value={stage.name} onChange={(e) => onChange({ name: e.target.value })} aria-label="Stage name" className="h-8" />
      <div className="flex items-center gap-1.5">
        <Input type="number" min={0} max={100} value={stage.probability} disabled={locked} onChange={(e) => onChange({ probability: Math.min(100, Math.max(0, e.target.valueAsNumber || 0)) })} className="h-8 w-16" aria-label="Probability" />
        <span className="text-xs text-muted-foreground">%</span>
      </div>
      <div className="flex items-center gap-1.5">
        <Input type="number" min={0} value={stage.rottingDays} disabled={locked} onChange={(e) => onChange({ rottingDays: e.target.valueAsNumber || 0 })} className="h-8 w-16" aria-label="Rotting days" />
        <span className="text-xs text-muted-foreground">days</span>
      </div>
      <span className="text-xs text-muted-foreground tabular">{dealCount} deals</span>
      <Tooltip content={locked ? "System stage" : dealCount ? "Move deals out before deleting" : "Delete stage"}>
        <span>
          <Button variant="ghost" size="icon-sm" disabled={locked || dealCount > 0} onClick={onDelete} aria-label="Delete stage">
            <Trash2 />
          </Button>
        </span>
      </Tooltip>
    </li>
  );
}

export function PipelineSettingsPage() {
  const stages = useCollection("stages");
  const deals = useCollection("deals");
  const [draft, setDraft] = useState<PipelineStage[]>(() => [...stages].sort((a, b) => a.order - b.order));
  const [name, setName] = useState("Sales Pipeline");
  const [currency, setCurrency] = useState("USD");
  const [rotting, setRotting] = useState(true);
  const [requireReason, setRequireReason] = useState(true);
  const dirty = JSON.stringify(draft) !== JSON.stringify([...stages].sort((a, b) => a.order - b.order));
  const sensors = useSensors(useSensor(PointerSensor), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id || LOCKED.has(String(over.id))) return;
    const from = draft.findIndex((s) => s.id === active.id);
    const to = draft.findIndex((s) => s.id === over.id);
    setDraft(arrayMove(draft, from, to).map((s, i) => ({ ...s, order: i })));
  };
  const update = (id: string, p: Partial<PipelineStage>) => setDraft((d) => d.map((s) => (s.id === id ? { ...s, ...p } : s)));
  const addStage = () => {
    const openCount = draft.filter((s) => !LOCKED.has(s.id)).length;
    const st: PipelineStage = { id: newId("st"), name: "New stage", probability: 50, color: COLORS[openCount % COLORS.length]!, order: openCount, rottingDays: 10 };
    const next = [...draft.filter((s) => !LOCKED.has(s.id)), st, ...draft.filter((s) => LOCKED.has(s.id))].map((s, i) => ({ ...s, order: i }));
    setDraft(next);
  };
  const save = () => {
    stageService.replaceAll(draft.map((s, i) => ({ ...s, order: i })));
    toast.success("Pipeline saved");
  };
  const reset = async () => {
    if (!(await confirm({ title: "Reset stages to defaults?", description: "Custom stages will be removed. Deals in removed stages keep their stage id.", confirmText: "Reset" }))) return;
    useDataStore.getState().replace("stages", structuredClone(seedData.stages));
    setDraft(structuredClone(seedData.stages));
    toast.success("Stages reset");
  };

  return (
    <>
      <PageHeader
        title="Pipeline Settings"
        description="Customize stages, probabilities and deal rules."
        breadcrumbs={[{ label: "Pipeline", href: "/pipeline" }, { label: "Settings" }]}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={reset}><RotateCcw /> Reset</Button>
            <Button size="sm" onClick={save} disabled={!dirty}>Save changes</Button>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_340px]">
        <Card>
          <CardHeader title="Stages" description="Drag to reorder. Won and Lost are system stages." action={<Button size="sm" variant="outline" onClick={addStage}><Plus /> Add stage</Button>} />
          <div className="p-5 pt-4">
            <div className="mb-2 hidden gap-3 px-3 text-xs font-medium text-muted-foreground sm:grid sm:grid-cols-[24px_28px_1fr_120px_120px_70px_36px]">
              <span /><span>Color</span><span>Name</span><span>Probability</span><span>Rotting after</span><span>Deals</span><span />
            </div>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={draft.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                <ul className="space-y-2">
                  {draft.map((s) => (
                    <StageRow
                      key={s.id}
                      stage={s}
                      dealCount={deals.filter((d) => d.stageId === s.id).length}
                      onChange={(p) => update(s.id, p)}
                      onDelete={() => setDraft((d) => d.filter((x) => x.id !== s.id))}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
            {dirty && <p className="mt-3 text-xs text-warning">You have unsaved changes.</p>}
          </div>
        </Card>
        <div className="space-y-4">
          <Card>
            <CardHeader title="General" />
            <div className="space-y-4 p-5 pt-4">
              <Field label="Pipeline name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <Field label="Currency">
                <Select value={currency} onValueChange={setCurrency} options={[{ value: "USD", label: "USD – US Dollar" }, { value: "VND", label: "VND – Vietnamese Đồng" }, { value: "EUR", label: "EUR – Euro" }]} />
              </Field>
            </div>
          </Card>
          <Card>
            <CardHeader title="Rules" />
            <div className="space-y-4 p-5 pt-4">
              <div className="flex items-start justify-between gap-4">
                <div><Label htmlFor="rot">Highlight rotting deals</Label><p className="text-xs text-muted-foreground">Flag deals idle longer than the stage limit.</p></div>
                <Switch id="rot" checked={rotting} onCheckedChange={setRotting} />
              </div>
              <div className="flex items-start justify-between gap-4">
                <div><Label htmlFor="reason">Require lost reason</Label><p className="text-xs text-muted-foreground">Ask for a reason when a deal is lost.</p></div>
                <Switch id="reason" checked={requireReason} onCheckedChange={setRequireReason} />
              </div>
              <Button variant="outline" size="sm" className="w-full" onClick={() => toast.success("Rules saved")}>Save rules</Button>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
