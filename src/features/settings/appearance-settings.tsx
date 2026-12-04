import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useThemeStore, type AccentColor, type ThemeMode } from "@/shared/stores/ui-store";
import { useLayoutStore } from "@/shared/stores/ui-store";
import { FadeIn } from "@/shared/components/motion";
import { cn } from "@/shared/utils/cn";
import { SettingToggle, SettingsCard } from "./settings-card";

const MODES: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];
const ACCENTS: { value: AccentColor; label: string; color: string }[] = [
  { value: "indigo", label: "Indigo", color: "oklch(0.52 0.2 275)" },
  { value: "blue", label: "Blue", color: "oklch(0.55 0.19 255)" },
  { value: "emerald", label: "Emerald", color: "oklch(0.56 0.13 163)" },
  { value: "rose", label: "Rose", color: "oklch(0.58 0.2 12)" },
  { value: "amber", label: "Amber", color: "oklch(0.64 0.16 55)" },
];

/** Miniature app preview used for the theme cards. */
function ThemePreview({ dark }: { dark: boolean }) {
  return (
    <div className={cn("flex h-24 overflow-hidden rounded-md border", dark ? "border-white/10 bg-[#15171f]" : "bg-[#f7f8fa]")}>
      <div className={cn("w-1/4 space-y-1.5 p-2", dark ? "bg-[#1a1d26]" : "bg-white")}>
        {[0, 1, 2, 3].map((i) => <div key={i} className={cn("h-1.5 rounded-full", i === 1 ? "bg-primary" : dark ? "bg-white/15" : "bg-black/10")} />)}
      </div>
      <div className="flex-1 space-y-1.5 p-2">
        <div className={cn("h-2 w-1/2 rounded-full", dark ? "bg-white/25" : "bg-black/20")} />
        <div className="grid grid-cols-2 gap-1.5">
          {[0, 1].map((i) => <div key={i} className={cn("h-6 rounded", dark ? "bg-[#1f2230]" : "bg-white shadow-sm")} />)}
        </div>
        <div className={cn("h-7 rounded", dark ? "bg-[#1f2230]" : "bg-white shadow-sm")} />
      </div>
    </div>
  );
}

export function AppearanceSettingsPage() {
  const { mode, setMode, accent, setAccent, density, setDensity } = useThemeStore();
  const { sidebarCollapsed, toggleSidebar } = useLayoutStore();
  return (
    <div className="space-y-6">
      <FadeIn delay={0.1} duration={0.5}>
        <SettingsCard title="Theme" description="Choose light, dark, or follow your system preference. Changes apply instantly.">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {MODES.map((m) => (
              <button
                key={m.value}
                onClick={() => setMode(m.value)}
                className={cn("rounded-xl border p-2 text-left transition hover:border-ring/50", mode === m.value && "border-primary ring-1 ring-primary")}
                aria-pressed={mode === m.value}
              >
                {m.value === "system" ? (
                  <div className="grid grid-cols-2 overflow-hidden rounded-md"><ThemePreview dark={false} /><ThemePreview dark /></div>
                ) : (
                  <ThemePreview dark={m.value === "dark"} />
                )}
                <span className="mt-2 flex items-center gap-2 px-1 text-sm font-medium">
                  <m.icon className="size-4 text-muted-foreground" /> {m.label}
                  {mode === m.value && <Check className="ml-auto size-4 text-primary" />}
                </span>
              </button>
            ))}
          </div>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        <SettingsCard title="Accent color" description="Primary color for buttons, links and charts.">
          <div className="flex flex-wrap gap-3">
            {ACCENTS.map((a) => (
              <button key={a.value} onClick={() => setAccent(a.value)} className="group flex flex-col items-center gap-1.5" aria-pressed={accent === a.value} aria-label={a.label}>
                <span className={cn("grid size-10 place-items-center rounded-full ring-offset-2 ring-offset-card transition", accent === a.value && "ring-2 ring-foreground")} style={{ background: a.color }}>
                  {accent === a.value && <Check className="size-4 text-white" />}
                </span>
                <span className="text-xs text-muted-foreground">{a.label}</span>
              </button>
            ))}
          </div>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.3} duration={0.5}>
        <SettingsCard title="Layout">
          <div className="divide-y">
            <SettingToggle id="compact" label="Compact density" description="Tighter corner radius for information-dense screens." checked={density === "compact"} onCheckedChange={(v) => setDensity(v ? "compact" : "comfortable")} />
            <SettingToggle id="sidebar" label="Collapsed sidebar" description="Show the sidebar as an icon rail on desktop." checked={sidebarCollapsed} onCheckedChange={toggleSidebar} />
          </div>
        </SettingsCard>
      </FadeIn>
    </div>
  );
}
