import * as React from "react";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Switch, Label } from "@/shared/components/ui/primitives";

/** Section card used on every settings page. */
export function SettingsCard({
  title,
  description,
  children,
  footer,
  onSave,
  saving,
  danger,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  onSave?: () => void;
  saving?: boolean;
  danger?: boolean;
}) {
  return (
    <Card className={danger ? "border-danger/40" : undefined}>
      <div className="p-5 sm:p-6">
        <h2 className={danger ? "text-section-title text-danger" : "text-section-title"}>{title}</h2>
        {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        <div className="mt-5">{children}</div>
      </div>
      {(footer || onSave) && (
        <div className="flex items-center justify-end gap-2 border-t bg-surface-muted/40 px-5 py-3 sm:px-6">
          {footer}
          {onSave && <Button size="sm" onClick={onSave} loading={saving}>Save changes</Button>}
        </div>
      )}
    </Card>
  );
}

/** Label + description + switch row. */
export function SettingToggle({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-6 py-3 first:pt-0 last:pb-0">
      <div>
        <Label htmlFor={id}>{label}</Label>
        {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  );
}

/** Wrap an async save with a short spinner + toast. */
export function useSave() {
  const [saving, setSaving] = React.useState(false);
  const save = async (fn?: () => Promise<unknown> | void, message = "Settings saved") => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    await fn?.();
    setSaving(false);
    const { toast } = await import("sonner");
    toast.success(message);
  };
  return { saving, save };
}
