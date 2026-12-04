import { useState } from "react";
import { Checkbox, RadioGroup, RadioGroupItem, Label } from "@/shared/components/ui/primitives";
import { FadeIn } from "@/shared/components/motion";
import { SettingToggle, SettingsCard, useSave } from "./settings-card";

const EVENTS = [
  { id: "deal_won", label: "Deal won or lost", desc: "When a deal you own or follow closes" },
  { id: "deal_stage", label: "Deal stage changes", desc: "When deals move between pipeline stages" },
  { id: "lead_assigned", label: "New lead assigned", desc: "When a lead is assigned to you" },
  { id: "task_due", label: "Task reminders", desc: "Before tasks are due and when overdue" },
  { id: "mention", label: "Mentions & comments", desc: "When someone @mentions you" },
  { id: "meeting", label: "Meeting reminders", desc: "15 minutes before calendar events" },
];
const CHANNELS = ["email", "push", "inapp"] as const;
const CHANNEL_LABEL = { email: "Email", push: "Push", inapp: "In-app" };

export function NotificationSettingsPage() {
  const { saving, save } = useSave();
  const [matrix, setMatrix] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(EVENTS.map((e, i) => [e.id, i % 2 ? ["inapp"] : ["email", "inapp", "push"]]))
  );
  const [digest, setDigest] = useState("daily");
  const [dnd, setDnd] = useState(true);
  const [sound, setSound] = useState(false);
  const toggle = (e: string, c: string) => setMatrix((m) => ({ ...m, [e]: m[e]!.includes(c) ? m[e]!.filter((x) => x !== c) : [...m[e]!, c] }));

  return (
    <div className="space-y-6">
      <FadeIn delay={0.1} duration={0.5}>
        <SettingsCard title="Notification channels" description="Choose how you're notified for each event." onSave={() => save()} saving={saving}>
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="py-2 text-left font-medium">Event</th>
                  {CHANNELS.map((c) => <th key={c} className="w-20 py-2 font-medium">{CHANNEL_LABEL[c]}</th>)}
                </tr>
              </thead>
              <tbody>
                {EVENTS.map((e) => (
                  <tr key={e.id} className="border-b last:border-0">
                    <td className="py-3 pr-4"><p className="font-medium">{e.label}</p><p className="text-xs text-muted-foreground">{e.desc}</p></td>
                    {CHANNELS.map((c) => (
                      <td key={c} className="py-3 text-center"><Checkbox checked={matrix[e.id]!.includes(c)} onCheckedChange={() => toggle(e.id, c)} aria-label={`${e.label} via ${CHANNEL_LABEL[c]}`} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        <SettingsCard title="Email digest" description="A summary of pipeline activity." onSave={() => save()} saving={saving}>
          <RadioGroup value={digest} onValueChange={setDigest} className="gap-3">
            {[
              { v: "realtime", l: "Real-time", d: "Send every notification as it happens" },
              { v: "daily", l: "Daily digest", d: "One email every morning at 8:00" },
              { v: "weekly", l: "Weekly digest", d: "Every Monday morning" },
              { v: "off", l: "Off", d: "Only in-app notifications" },
            ].map((o) => (
              <label key={o.v} htmlFor={`dg-${o.v}`} className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary-soft/50">
                <RadioGroupItem id={`dg-${o.v}`} value={o.v} className="mt-0.5" />
                <span><Label htmlFor={`dg-${o.v}`}>{o.l}</Label><span className="block text-xs text-muted-foreground">{o.d}</span></span>
              </label>
            ))}
          </RadioGroup>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.3} duration={0.5}>
        <SettingsCard title="Preferences">
          <div className="divide-y">
            <SettingToggle id="dnd" label="Do not disturb outside working hours" description="Mute push notifications 7 PM – 8 AM" checked={dnd} onCheckedChange={setDnd} />
            <SettingToggle id="sound" label="Notification sounds" checked={sound} onCheckedChange={setSound} />
          </div>
        </SettingsCard>
      </FadeIn>
    </div>
  );
}
