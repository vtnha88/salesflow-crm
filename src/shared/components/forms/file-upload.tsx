import * as React from "react";
import { FileText, Image as ImageIcon, UploadCloud, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/primitives";
import { cn } from "@/shared/utils/cn";

export interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  progress: number;
  file: File;
}

const fmtSize = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

/**
 * Drag & drop file upload with simulated progress.
 * Replace the progress simulation with your upload request.
 */
export function FileUpload({
  accept,
  multiple = true,
  maxSizeMb = 10,
  onFilesChange,
  compact,
  className,
}: {
  accept?: string;
  multiple?: boolean;
  maxSizeMb?: number;
  onFilesChange?: (files: UploadedFile[]) => void;
  compact?: boolean;
  className?: string;
}) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [drag, setDrag] = React.useState(false);
  const [files, setFiles] = React.useState<UploadedFile[]>([]);
  const [error, setError] = React.useState<string>();

  React.useEffect(() => onFilesChange?.(files), [files, onFilesChange]);

  const add = (list: FileList | null) => {
    if (!list) return;
    setError(undefined);
    const incoming = Array.from(list).filter((f) => {
      if (f.size > maxSizeMb * 1e6) {
        setError(`${f.name} exceeds ${maxSizeMb} MB`);
        return false;
      }
      return true;
    });
    const mapped = incoming.map((f) => ({ id: crypto.randomUUID(), name: f.name, size: f.size, type: f.type, progress: 0, file: f }));
    setFiles((prev) => (multiple ? [...prev, ...mapped] : mapped.slice(0, 1)));
    mapped.forEach((m) => {
      const timer = setInterval(() => {
        setFiles((prev) =>
          prev.map((p) => {
            if (p.id !== m.id) return p;
            const progress = Math.min(100, p.progress + 12 + Math.random() * 18);
            if (progress >= 100) clearInterval(timer);
            return { ...p, progress };
          })
        );
      }, 180);
    });
  };

  return (
    <div className={cn("space-y-3", className)}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          add(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-surface-muted/40 text-center transition outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
          compact ? "px-4 py-6" : "px-6 py-10",
          drag ? "border-primary bg-primary-soft/50" : "hover:border-ring/50 hover:bg-surface-muted"
        )}
      >
        <span className="mb-3 grid size-10 place-items-center rounded-full border bg-surface shadow-xs">
          <UploadCloud className="size-5 text-primary" />
        </span>
        <p className="text-sm font-medium">
          <span className="text-primary">Click to upload</span> or drag and drop
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {accept ? accept.replaceAll(",", ", ") : "Any file"} · up to {maxSizeMb} MB
        </p>
        <input ref={inputRef} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </div>
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((f) => {
            const Icon = f.type.startsWith("image") ? ImageIcon : FileText;
            return (
              <li key={f.id} className="flex items-center gap-3 rounded-lg border bg-surface p-2.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary-soft text-primary">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate font-medium">{f.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular">
                      {f.progress >= 100 ? fmtSize(f.size) : `${Math.round(f.progress)}%`}
                    </span>
                  </div>
                  <Progress value={f.progress} className="mt-1.5 h-1" indicatorClassName={f.progress >= 100 ? "bg-success" : undefined} />
                </div>
                <Button type="button" variant="ghost" size="icon-xs" onClick={() => setFiles((p) => p.filter((x) => x.id !== f.id))} aria-label={`Remove ${f.name}`}>
                  <X />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
