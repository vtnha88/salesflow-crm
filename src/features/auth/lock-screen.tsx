import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Lock } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { Brand } from "@/shared/components/layout/brand";
import { useCurrentUser } from "@/shared/hooks/use-data";
import { useDocumentTitle } from "@/shared/hooks/use-misc";
import { authService } from '@/shared/services';
import { PasswordInput } from "./auth-shared";

export function LockScreenPage() {
  useDocumentTitle("Locked");
  const me = useCurrentUser();
  const navigate = useNavigate();
  const [now, setNow] = useState(new Date());
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000 * 15);
    return () => clearInterval(t);
  }, []);

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.unlock(pw);
      toast.success("Welcome back");
      navigate("/dashboards/sales");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-between px-5 py-10">
      <Brand />
      <div className="w-full max-w-sm text-center">
        <p className="text-6xl font-semibold tracking-tight tabular">{format(now, "h:mm")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{format(now, "EEEE, MMMM d")}</p>
        <div className="mt-10 rounded-2xl border bg-card/80 p-6 shadow-pop backdrop-blur">
          <div className="relative mx-auto w-fit">
            <EntityAvatar name={me.name} hue={me.avatarHue} size="2xl" />
            <span className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-full border-2 border-card bg-foreground text-background"><Lock className="size-3.5" /></span>
          </div>
          <p className="mt-4 font-semibold">{me.name}</p>
          <p className="text-sm text-muted-foreground">Your session is locked</p>
          <form onSubmit={unlock} className="mt-5 flex gap-2">
            <div className="flex-1">
              <PasswordInput value={pw} onChange={(e) => { setPw(e.target.value); setError(""); }} placeholder="Enter password" aria-label="Password" aria-invalid={!!error || undefined} autoFocus />
            </div>
            <Button type="submit" size="icon" loading={loading} aria-label="Unlock">{!loading && <ArrowRight />}</Button>
          </form>
          {error && <p className="mt-2 text-left text-xs font-medium text-danger">{error}</p>}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">Not you? <Link to="/auth/login" className="font-medium text-primary hover:underline">Sign in as a different user</Link></p>
      </div>
      <p className="text-xs text-muted-foreground">Demo template · any password unlocks</p>
    </div>
  );
}
