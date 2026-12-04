import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, Rocket, Wrench } from "lucide-react";
import { addDays, addHours, differenceInSeconds } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Brand } from "@/shared/components/layout/brand";
import { useDocumentTitle } from "@/shared/hooks/use-misc";

function useCountdown(target: Date) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, differenceInSeconds(target, now));
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

function Subscribe({ cta }: { cta: string }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  if (done) return <p className="flex items-center justify-center gap-2 text-sm font-medium text-success"><CheckCircle2 className="size-4" /> You're on the list – we'll email you.</p>;
  return (
    <form
      className="mx-auto flex w-full max-w-sm gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) return toast.error("Enter a valid email");
        setDone(true);
      }}
    >
      <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" aria-label="Email" />
      <Button type="submit">{cta}</Button>
    </form>
  );
}

export function MaintenancePage() {
  useDocumentTitle("Maintenance");
  const [target] = useState(() => addHours(new Date(), 2));
  const c = useCountdown(target);
  return (
    <div className="flex min-h-dvh flex-col items-center px-5 py-8">
      <Brand />
      <div className="flex max-w-xl flex-1 flex-col items-center justify-center text-center">
        <span className="grid size-16 place-items-center rounded-2xl border bg-surface shadow-card"><Wrench className="size-7 text-primary" /></span>
        <h1 className="text-display mt-6">We'll be back soon</h1>
        <p className="mt-3 text-muted-foreground">SalesFlow is undergoing scheduled maintenance to improve performance. Your data is safe and nothing is lost.</p>
        <div className="mt-8 flex items-center gap-2 rounded-full border bg-surface px-4 py-2 text-sm shadow-xs">
          <Clock className="size-4 text-muted-foreground" />
          Estimated time remaining:
          <span className="font-semibold tabular">{String(c.hours).padStart(2, "0")}:{String(c.minutes).padStart(2, "0")}:{String(c.seconds).padStart(2, "0")}</span>
        </div>
        <ol className="mt-8 w-full max-w-sm space-y-3 text-left text-sm">
          {[
            { l: "Database upgrade", d: true },
            { l: "Search index rebuild", d: true },
            { l: "Rolling out new reporting engine", d: false },
          ].map((s) => (
            <li key={s.l} className="flex items-center gap-3">
              <span className={s.d ? "grid size-5 place-items-center rounded-full bg-success text-white" : "size-5 animate-pulse rounded-full border-2 border-primary"}>{s.d && <CheckCircle2 className="size-3.5" />}</span>
              <span className={s.d ? "text-muted-foreground line-through" : "font-medium"}>{s.l}</span>
            </li>
          ))}
        </ol>
        <div className="mt-8 w-full"><Subscribe cta="Notify me" /></div>
      </div>
      <Link to="/dashboards/sales" className="text-xs text-muted-foreground hover:text-foreground">Back to the demo dashboard</Link>
    </div>
  );
}

export function ComingSoonPage() {
  useDocumentTitle("Coming soon");
  const [target] = useState(() => addDays(new Date(), 24));
  const c = useCountdown(target);
  return (
    <div className="flex min-h-dvh flex-col items-center px-5 py-8">
      <Brand />
      <div className="flex max-w-2xl flex-1 flex-col items-center justify-center text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary"><Rocket className="size-3.5" /> Launching soon</span>
        <h1 className="text-display mt-5 text-balance">AI forecasting is almost here</h1>
        <p className="mt-3 text-muted-foreground">Predict your quarter with confidence. Be the first to know when it ships.</p>
        <div className="mt-10 grid grid-cols-4 gap-3 sm:gap-4">
          {(["days", "hours", "minutes", "seconds"] as const).map((k) => (
            <div key={k} className="w-[4.5rem] rounded-xl border bg-card p-3 shadow-card sm:w-24 sm:p-4">
              <p className="text-2xl font-semibold tabular sm:text-4xl">{String(c[k]).padStart(2, "0")}</p>
              <p className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">{k}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 w-full"><Subscribe cta="Get early access" /></div>
      </div>
      <Link to="/dashboards/sales" className="text-xs text-muted-foreground hover:text-foreground">Back to the demo dashboard</Link>
    </div>
  );
}
