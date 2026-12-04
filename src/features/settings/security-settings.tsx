import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { KeyRound, Laptop, ShieldCheck, Smartphone } from "lucide-react";
import { subDays, subHours } from "date-fns";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Input } from "@/shared/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { FormField, Field } from "@/shared/components/forms/form-field";
import { FadeIn } from "@/shared/components/motion";
import { PasswordStrength } from "@/features/auth/auth-shared";
import { formatRelative } from "@/shared/utils/format";
import { SettingToggle, SettingsCard } from "./settings-card";

const schema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z.string().min(8, "At least 8 characters").regex(/[A-Z]/, "Include an uppercase letter").regex(/[0-9]/, "Include a number"),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { message: "Passwords don't match", path: ["confirm"] });
type Values = z.infer<typeof schema>;

export function SecuritySettingsPage() {
  const { control, handleSubmit, reset, formState } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { current: "", next: "", confirm: "" } });
  const next = useWatch({ control, name: "next" });
  const [twoFa, setTwoFa] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [code, setCode] = useState("");
  const [alerts, setAlerts] = useState(true);
  const [sessions, setSessions] = useState([
    { id: "1", device: "MacBook Pro · Chrome", ip: "113.161.xx.xx", icon: Laptop, at: subHours(new Date(), 0.2).toISOString(), current: true },
    { id: "2", device: "iPhone 15 · SalesFlow app", ip: "27.72.xx.xx", icon: Smartphone, at: subHours(new Date(), 6).toISOString(), current: false },
    { id: "3", device: "Windows · Edge", ip: "42.115.xx.xx", icon: Laptop, at: subDays(new Date(), 3).toISOString(), current: false },
  ]);

  const submit = handleSubmit(async () => {
    await new Promise((r) => setTimeout(r, 600));
    reset();
    toast.success("Password updated");
  });

  return (
    <div className="space-y-6">
      <FadeIn delay={0.1} duration={0.5}>
        <form onSubmit={submit} noValidate>
          <SettingsCard title="Change password" description="Use a strong password you don't use elsewhere." footer={<Button type="submit" size="sm" loading={formState.isSubmitting}>Update password</Button>}>
            <div className="grid max-w-md gap-4">
              <FormField control={control} name="current" label="Current password" render={(f, inv) => <Input {...f} type="password" autoComplete="current-password" aria-invalid={inv} />} />
              <FormField control={control} name="next" label="New password" render={(f, inv) => <Input {...f} type="password" autoComplete="new-password" aria-invalid={inv} />} />
              <PasswordStrength value={next} />
              <FormField control={control} name="confirm" label="Confirm new password" render={(f, inv) => <Input {...f} type="password" autoComplete="new-password" aria-invalid={inv} />} />
            </div>
          </SettingsCard>
        </form>
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        <SettingsCard title="Two-factor authentication" description="Add an extra layer of security to your account.">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary"><ShieldCheck className="size-5" /></span>
              <div>
                <p className="flex items-center gap-2 text-sm font-medium">Authenticator app {twoFa ? <Badge variant="success">Enabled</Badge> : <Badge variant="neutral">Off</Badge>}</p>
                <p className="text-xs text-muted-foreground">Use an app like 1Password or Google Authenticator.</p>
              </div>
            </div>
            {twoFa ? (
              <Button variant="outline" size="sm" onClick={() => { setTwoFa(false); toast.info("Two-factor authentication disabled"); }}>Disable</Button>
            ) : (
              <Button size="sm" onClick={() => setSetupOpen(true)}>Enable</Button>
            )}
          </div>
          <div className="mt-4 divide-y">
            <SettingToggle id="alerts" label="Login alerts" description="Email me when a new device signs in." checked={alerts} onCheckedChange={setAlerts} />
          </div>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.3} duration={0.5}>
        <SettingsCard
          title="Active sessions"
          description="Devices where you're signed in."
          footer={<Button variant="outline" size="sm" onClick={() => { setSessions((s) => s.filter((x) => x.current)); toast.success("Signed out of other sessions"); }}>Sign out other sessions</Button>}
        >
          <ul className="divide-y">
            {sessions.map((s) => (
              <li key={s.id} className="flex items-center gap-3 py-3 first:pt-0">
                <span className="grid size-9 place-items-center rounded-lg bg-surface-muted"><s.icon className="size-4 text-muted-foreground" /></span>
                <div className="min-w-0 flex-1"><p className="text-sm font-medium">{s.device}</p><p className="text-xs text-muted-foreground">{s.ip} · {formatRelative(s.at)}</p></div>
                {s.current ? <Badge variant="success">Current</Badge> : <Button variant="ghost" size="xs" onClick={() => { setSessions((all) => all.filter((x) => x.id !== s.id)); toast.success("Session revoked"); }}>Revoke</Button>}
              </li>
            ))}
          </ul>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.4} duration={0.5}>
        <SettingsCard title="API keys" description="Keys for integrating with your own backend (UI only).">
          <div className="flex items-center gap-3 rounded-lg border bg-surface-muted/50 p-3 font-mono text-sm">
            <KeyRound className="size-4 text-muted-foreground" />
            <span className="flex-1 truncate">sf_live_••••••••••••••••3f9a</span>
            <Button variant="outline" size="xs" onClick={() => toast.success("New key generated (demo)")}>Regenerate</Button>
          </div>
        </SettingsCard>
      </FadeIn>

      <Dialog open={setupOpen} onOpenChange={setSetupOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Set up authenticator</DialogTitle>
            <DialogDescription>Scan the code with your authenticator app, then enter the 6-digit code.</DialogDescription>
          </DialogHeader>
          <div className="mx-auto grid size-40 grid-cols-8 gap-0.5 rounded-lg border bg-white p-2" aria-label="Sample QR code">
            {Array.from({ length: 64 }).map((_, i) => <span key={i} className={(i * 7 + (i >> 3) * 3) % 5 < 2 ? "bg-black" : "bg-white"} />)}
          </div>
          <Field label="Verification code" hint="Any 6 digits work in the demo">
            <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" className="text-center font-mono tracking-[0.5em]" placeholder="000000" />
          </Field>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSetupOpen(false)}>Cancel</Button>
            <Button disabled={code.length !== 6} onClick={() => { setTwoFa(true); setSetupOpen(false); setCode(""); toast.success("Two-factor authentication enabled"); }}>Verify & enable</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
