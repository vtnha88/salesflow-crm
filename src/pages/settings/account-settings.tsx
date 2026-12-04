import { useState } from "react";
import { Check, CreditCard, Download, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Input } from "@/shared/components/ui/input";
import { Progress } from "@/shared/components/ui/primitives";
import { Field } from "@/shared/components/forms/form-field";
import { confirm } from "@/shared/components/ui/confirm-dialog";
import { FadeIn } from "@/shared/components/motion";
import { useDataStore } from "@/shared/stores/data-store";
import { useCollection } from "@/shared/hooks/use-data";
import { downloadCsv, toCsv } from "@/shared/utils/csv";
import { SettingsCard } from "./settings-card";

export function AccountSettingsPage() {
  const users = useCollection("users");
  const contacts = useCollection("contacts");
  const leads = useCollection("leads");
  const [workspace, setWorkspace] = useState("SalesFlow Inc.");
  const [slug, setSlug] = useState("salesflow");

  return (
    <div className="space-y-6">
      <FadeIn delay={0.1} duration={0.5}>
        <SettingsCard title="Workspace" description="Your organization's name and URL." onSave={() => toast.success("Workspace updated")}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Workspace name"><Input value={workspace} onChange={(e) => setWorkspace(e.target.value)} /></Field>
            <Field label="Workspace URL" hint={`app.example.com/${slug}`}><Input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))} /></Field>
          </div>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        <SettingsCard title="Plan & usage" description="You're on the Enterprise plan (demo).">
          <div className="rounded-xl border bg-gradient-to-br from-primary-soft to-surface p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2"><p className="text-lg font-semibold">Enterprise</p><Badge variant="solid">Current</Badge></div>
                <p className="text-sm text-muted-foreground">$149 per seat / month · billed annually</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => toast.info("Contact sales to change plans (demo)")}>Change plan</Button>
            </div>
            <ul className="mt-4 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
              {["Unlimited pipelines", "Advanced reporting", "SSO & SCIM", "Priority support"].map((f) => (
                <li key={f} className="flex items-center gap-2"><Check className="size-4 text-success" />{f}</li>
              ))}
            </ul>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[
              { label: "Seats", used: users.length, total: 25 },
              { label: "Contacts", used: contacts.length + leads.length, total: 10000 },
              { label: "Storage", used: 3.2, total: 50, unit: "GB" },
            ].map((u) => (
              <div key={u.label}>
                <div className="mb-1.5 flex justify-between text-sm"><span>{u.label}</span><span className="text-muted-foreground tabular">{u.used}{u.unit ?? ""} / {u.total.toLocaleString()}{u.unit ?? ""}</span></div>
                <Progress value={(u.used / u.total) * 100} />
              </div>
            ))}
          </div>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.3} duration={0.5}>
        <SettingsCard title="Payment method">
          <div className="flex flex-wrap items-center gap-4 rounded-lg border p-4">
            <span className="grid h-10 w-14 place-items-center rounded-md bg-foreground text-background"><CreditCard className="size-5" /></span>
            <div className="flex-1"><p className="text-sm font-medium">Visa ending in 4242</p><p className="text-xs text-muted-foreground">Expires 08/2028 · sample card</p></div>
            <Button size="sm" variant="outline" onClick={() => toast.info("Payment forms are not part of this UI template")}>Update</Button>
          </div>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.4} duration={0.5}>
        <SettingsCard title="Data" description="Export your data or reset the demo.">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                downloadCsv("contacts-export", toCsv(["firstName", "lastName", "email", "phone", "title"], contacts.map((c) => [c.firstName, c.lastName, c.email, c.phone, c.title])));
                toast.success("Export started");
              }}
            >
              <Download /> Export contacts
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                if (await confirm({ title: "Reset demo data?", description: "All changes you made in this demo (stored in your browser) will be replaced with the original sample data.", confirmText: "Reset data" })) {
                  useDataStore.getState().resetDemoData();
                  toast.success("Demo data restored");
                }
              }}
            >
              <RotateCcw /> Reset demo data
            </Button>
          </div>
        </SettingsCard>
      </FadeIn>

      <FadeIn delay={0.5} duration={0.5}>
        <SettingsCard title="Delete workspace" description="Permanently delete this workspace and all of its data." danger>
          <Button
            variant="destructive"
            size="sm"
            onClick={async () => {
              if (await confirm({ title: "Delete workspace?", description: "This is a demo – nothing will actually be deleted.", destructive: true, confirmText: "Delete workspace" }))
                toast.error("Workspace deletion is disabled in the demo");
            }}
          >
            Delete workspace
          </Button>
        </SettingsCard>
      </FadeIn>
    </div>
  );
}
