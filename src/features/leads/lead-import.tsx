import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, CheckCircle2, Download, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Select } from "@/shared/components/ui/select";
import { Alert } from "@/shared/components/ui/feedback";
import { Switch, Label } from "@/shared/components/ui/primitives";
import { FileUpload, type UploadedFile } from "@/shared/components/forms/file-upload";
import { downloadCsv, parseCsv, toCsv } from "@/shared/utils/csv";
import { leadService } from '@/shared/services';
import { SOURCES } from "@/shared/mocks/_seed";
import type { Lead, LeadSource } from "@/shared/types";
import { cn } from "@/shared/utils/cn";

const FIELDS: { key: keyof Lead; label: string; required?: boolean }[] = [
  { key: "name", label: "Full name", required: true },
  { key: "email", label: "Email", required: true },
  { key: "phone", label: "Phone" },
  { key: "companyName", label: "Company", required: true },
  { key: "title", label: "Job title" },
  { key: "source", label: "Source" },
  { key: "estimatedValue", label: "Estimated value" },
  { key: "city", label: "City" },
  { key: "country", label: "Country" },
];

const SAMPLE = toCsv(
  ["Full name", "Email", "Phone", "Company", "Job title", "Source", "Estimated value", "City", "Country"],
  [
    ["Trần Minh Khoa", "khoa@saigonfresh.vn", "+84 28 555 1234", "Saigon Fresh", "COO", "Website", "24000", "Ho Chi Minh City", "Vietnam"],
    ["Hannah Schmidt", "hannah@nordlicht.de", "+49 30 555 8812", "Nordlicht GmbH", "Head of Sales", "Event", "56000", "Berlin", "Germany"],
    ["Kenji Watanabe", "kenji@sorabank.jp", "+81 3 555 2231", "Sora Bank", "IT Manager", "LinkedIn", "88000", "Tokyo", "Japan"],
    ["Lê Thu Trang", "trang@hanoiedu.vn", "+84 24 555 7790", "Hanoi Edu", "Founder", "Referral", "12000", "Hanoi", "Vietnam"],
    ["Missing Email", "", "+1 415 555 0000", "Example Co", "CEO", "Website", "5000", "San Francisco", "United States"],
  ]
);

const STEPS = ["Upload file", "Map columns", "Review & import"];

export function LeadImportPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [rows, setRows] = useState<string[][]>([]);
  const [fileName, setFileName] = useState("");
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [skipInvalid, setSkipInvalid] = useState(true);
  const [importing, setImporting] = useState(false);

  const headers = rows[0] ?? [];
  const body = rows.slice(1);

  const loadText = (text: string, name: string) => {
    const parsed = parseCsv(text);
    if (parsed.length < 2) {
      toast.error("The file has no data rows");
      return;
    }
    setRows(parsed);
    setFileName(name);
    // Auto-map columns by fuzzy header match
    const auto: Record<string, string> = {};
    FIELDS.forEach((f) => {
      const idx = parsed[0]!.findIndex((h) => h.toLowerCase().replace(/[^a-z]/g, "").includes(f.label.toLowerCase().replace(/[^a-z]/g, "")));
      if (idx >= 0) auto[f.key] = String(idx);
    });
    setMapping(auto);
    setStep(1);
  };

  const onFiles = (files: UploadedFile[]) => {
    const f = files.at(-1);
    if (!f || f.name === fileName) return;
    f.file.text().then((t) => loadText(t, f.name));
  };

  const records = useMemo(
    () =>
      body.map((r) => {
        const get = (k: string) => (mapping[k] !== undefined ? r[Number(mapping[k])]?.trim() ?? "" : "");
        const errors: string[] = [];
        FIELDS.filter((f) => f.required).forEach((f) => !get(f.key) && errors.push(`${f.label} missing`));
        if (get("email") && !/^\S+@\S+\.\S+$/.test(get("email"))) errors.push("Invalid email");
        return { get, errors };
      }),
    [body, mapping]
  );
  const valid = records.filter((r) => !r.errors.length);
  const requiredMapped = FIELDS.filter((f) => f.required).every((f) => mapping[f.key] !== undefined);

  const runImport = async () => {
    setImporting(true);
    const list = skipInvalid ? valid : records;
    for (const r of list) {
      const src = r.get("source");
      await leadService.create({
        name: r.get("name") || "Unknown",
        email: r.get("email"),
        phone: r.get("phone"),
        companyName: r.get("companyName") || "—",
        title: r.get("title"),
        source: (SOURCES as readonly string[]).includes(src) ? (src as LeadSource) : "Website",
        status: "new",
        score: 40,
        estimatedValue: Number(r.get("estimatedValue")) || 0,
        ownerId: "u-6",
        city: r.get("city"),
        country: r.get("country"),
        industry: "SaaS",
        tags: ["Imported"],
        notes: `Imported from ${fileName}`,
        lastActivityAt: new Date().toISOString(),
        avatarHue: Math.floor(Math.random() * 360),
      });
    }
    setImporting(false);
    toast.success(`${list.length} leads imported`);
    navigate("/leads");
  };

  return (
    <>
      <PageHeader
        title="Import leads"
        description="Upload a CSV file, map its columns and review before importing."
        breadcrumbs={[{ label: "Leads", href: "/leads" }, { label: "Import" }]}
        actions={
          <Button variant="outline" size="sm" onClick={() => downloadCsv("salesflow-leads-sample", SAMPLE)}>
            <Download /> Sample CSV
          </Button>
        }
      />

      {/* Stepper */}
      <ol className="mb-6 flex items-center gap-2 relative overflow-x-auto no-scrollbar">
        {STEPS.map((s, i) => (
          <li key={s} className="flex shrink-0 items-center gap-2">
            <span
              className={cn(
                "grid size-7 place-items-center rounded-full border text-xs font-semibold",
                i < step ? "border-primary bg-primary text-primary-foreground" : i === step ? "border-primary text-primary" : "text-muted-foreground"
              )}
            >
              {i < step ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span className={cn("text-sm font-medium", i > step && "text-muted-foreground")}>{s}</span>
            {i < STEPS.length - 1 && <span className="mx-2 h-px w-10 bg-border" />}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <Card className="p-6">
          <FileUpload accept=".csv,text/csv" multiple={false} maxSizeMb={5} onFilesChange={onFiles} />
          <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-lg border bg-surface-muted/50 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="size-8 text-success" />
              <div>
                <p className="text-sm font-medium">Don't have a file?</p>
                <p className="text-xs text-muted-foreground">Load a sample with 5 rows (one invalid) to try the import flow.</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => loadText(SAMPLE, "sample-leads.csv")}>Use sample data</Button>
          </div>
        </Card>
      )}

      {step === 1 && (
        <Card className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-section-title">Map columns</h2>
              <p className="text-sm text-muted-foreground">{fileName} · {body.length} rows · {headers.length} columns</p>
            </div>
          </div>
          <div className="divide-y rounded-lg border">
            {FIELDS.map((f) => (
              <div key={f.key} className="grid grid-cols-1 items-center gap-2 px-4 py-3 sm:grid-cols-[1fr_24px_1fr_1fr]">
                <span className="text-sm font-medium">
                  {f.label} {f.required && <span className="text-danger">*</span>}
                </span>
                <ArrowRight className="hidden size-4 text-muted-foreground sm:block" />
                <Select
                  value={mapping[f.key]}
                  onValueChange={(v) => setMapping((m) => ({ ...m, [f.key]: v }))}
                  placeholder="Choose column…"
                  options={[...headers.map((h, i) => ({ value: String(i), label: h }))]}
                />
                <span className="truncate text-xs text-muted-foreground">
                  e.g. {mapping[f.key] !== undefined ? body[0]?.[Number(mapping[f.key])] || "—" : "—"}
                </span>
              </div>
            ))}
          </div>
          {!requiredMapped && <Alert variant="warning" className="mt-4" title="Map all required fields to continue" />}
          <div className="mt-6 flex justify-between">
            <Button variant="outline" onClick={() => setStep(0)}><ArrowLeft /> Back</Button>
            <Button onClick={() => setStep(2)} disabled={!requiredMapped}>Review <ArrowRight /></Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card className="p-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-lg border p-4"><p className="text-xs text-muted-foreground">Total rows</p><p className="text-2xl font-semibold tabular">{records.length}</p></div>
            <div className="rounded-lg border border-success/30 bg-success-soft p-4"><p className="text-xs text-muted-foreground">Ready to import</p><p className="text-2xl font-semibold tabular text-success">{valid.length}</p></div>
            <div className="rounded-lg border border-danger/30 bg-danger-soft p-4"><p className="text-xs text-muted-foreground">With errors</p><p className="text-2xl font-semibold tabular text-danger">{records.length - valid.length}</p></div>
          </div>

          <div className="mt-5 relative overflow-x-auto rounded-lg border scrollbar-thin">
            <table className="w-full text-sm">
              <thead className="bg-surface-muted text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">#</th>
                  {FIELDS.slice(0, 6).map((f) => <th key={f.key} className="whitespace-nowrap px-3 py-2 font-medium">{f.label}</th>)}
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={i} className={cn("border-t", r.errors.length && "bg-danger-soft/40")}>
                    <td className="px-3 py-2 text-muted-foreground tabular">{i + 1}</td>
                    {FIELDS.slice(0, 6).map((f) => <td key={f.key} className="whitespace-nowrap px-3 py-2">{r.get(f.key) || <span className="text-muted-foreground">—</span>}</td>)}
                    <td className="whitespace-nowrap px-3 py-2">
                      {r.errors.length ? (
                        <span className="flex items-center gap-1 text-xs font-medium text-danger"><AlertTriangle className="size-3.5" /> {r.errors.join(", ")}</span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs font-medium text-success"><CheckCircle2 className="size-3.5" /> Valid</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <Switch id="skip" checked={skipInvalid} onCheckedChange={setSkipInvalid} />
            <Label htmlFor="skip">Skip rows with errors</Label>
          </div>

          <div className="mt-6 flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)}><ArrowLeft /> Back</Button>
            <div className="flex gap-2">
              <Button variant="ghost" asChild><Link to="/leads">Cancel</Link></Button>
              <Button onClick={runImport} loading={importing} disabled={(skipInvalid ? valid.length : records.length) === 0}>
                Import {skipInvalid ? valid.length : records.length} leads
              </Button>
            </div>
          </div>
        </Card>
      )}
    </>
  );
}
