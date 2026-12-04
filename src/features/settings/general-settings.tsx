import { useState } from "react";
import { Select } from "@/shared/components/ui/select";
import { Field } from "@/shared/components/forms/form-field";
import { FadeIn } from "@/shared/components/motion";
import { SettingToggle, SettingsCard, useSave } from "./settings-card";

export function GeneralSettingsPage() {
  const { saving, save } = useSave();
  const [s, setS] = useState({
    language: "en", currency: "USD", dateFormat: "MMM d, yyyy", weekStart: "monday", timezone: "Asia/Ho_Chi_Minh",
    fiscalYear: "january", autoAssign: true, dedupe: true, requirePhone: false, defaultView: "list",
  });
  const set = <K extends keyof typeof s>(k: K, v: (typeof s)[K]) => setS((p) => ({ ...p, [k]: v }));

  return (
    <div className="space-y-6">
      <FadeIn delay={0.1} duration={0.5}>
        <SettingsCard title="Localization" description="Language, currency and date formats for your workspace." onSave={() => save()} saving={saving}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Language"><Select value={s.language} onValueChange={(v) => set("language", v)} options={[{ value: "en", label: "English" }, { value: "vi", label: "Tiếng Việt" }, { value: "ja", label: "日本語" }, { value: "de", label: "Deutsch" }]} /></Field>
            <Field label="Default currency"><Select value={s.currency} onValueChange={(v) => set("currency", v)} options={[{ value: "USD", label: "US Dollar (USD)" }, { value: "VND", label: "Vietnamese Đồng (VND)" }, { value: "EUR", label: "Euro (EUR)" }, { value: "JPY", label: "Japanese Yen (JPY)" }]} /></Field>
            <Field label="Date format"><Select value={s.dateFormat} onValueChange={(v) => set("dateFormat", v)} options={[{ value: "MMM d, yyyy", label: "Dec 1, 2026" }, { value: "dd/MM/yyyy", label: "01/12/2026" }, { value: "yyyy-MM-dd", label: "2026-12-01" }]} /></Field>
            <Field label="Timezone"><Select value={s.timezone} onValueChange={(v) => set("timezone", v)} options={["Asia/Ho_Chi_Minh", "Asia/Singapore", "Asia/Tokyo", "Europe/London", "America/New_York", "America/Los_Angeles"].map((t) => ({ value: t, label: t.replace("_", " ") }))} /></Field>
            <Field label="Week starts on"><Select value={s.weekStart} onValueChange={(v) => set("weekStart", v)} options={[{ value: "monday", label: "Monday" }, { value: "sunday", label: "Sunday" }]} /></Field>
            <Field label="Fiscal year starts"><Select value={s.fiscalYear} onValueChange={(v) => set("fiscalYear", v)} options={["january", "april", "july", "october"].map((m) => ({ value: m, label: m[0]!.toUpperCase() + m.slice(1) }))} /></Field>
          </div>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        <SettingsCard title="CRM behaviour" description="Defaults applied when records are created." onSave={() => save()} saving={saving}>
          <div className="divide-y">
            <SettingToggle id="auto" label="Auto-assign new leads" description="Distribute inbound leads round-robin across SDRs." checked={s.autoAssign} onCheckedChange={(v) => set("autoAssign", v)} />
            <SettingToggle id="dedupe" label="Duplicate detection" description="Warn when a contact with the same email already exists." checked={s.dedupe} onCheckedChange={(v) => set("dedupe", v)} />
            <SettingToggle id="phone" label="Require phone number" description="Make phone mandatory on new contacts." checked={s.requirePhone} onCheckedChange={(v) => set("requirePhone", v)} />
          </div>
          <Field label="Default record view" className="mt-4 max-w-xs">
            <Select value={s.defaultView} onValueChange={(v) => set("defaultView", v)} options={[{ value: "list", label: "List" }, { value: "grid", label: "Grid" }, { value: "board", label: "Board" }]} />
          </Field>
        </SettingsCard>
      </FadeIn>
    </div>
  );
}
