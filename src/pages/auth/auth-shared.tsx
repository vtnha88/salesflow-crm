import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input, type InputProps } from "@/shared/components/ui/input";
import { cn } from "@/shared/utils/cn";

export function AuthHeading({ title, description, icon }: { title: string; description?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="mb-8">
      {icon && <div className="mb-5 grid size-12 place-items-center rounded-xl border bg-surface shadow-card [&_svg]:size-5 [&_svg]:text-primary">{icon}</div>}
      <h1 className="text-[1.625rem] font-semibold tracking-tight">{title}</h1>
      {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}

/** Password input with show/hide toggle. */
export function PasswordInput(props: InputProps) {
  const [show, setShow] = React.useState(false);
  return (
    <Input
      {...props}
      type={show ? "text" : "password"}
      rightSlot={
        <button type="button" onClick={() => setShow((s) => !s)} className="grid size-6 place-items-center rounded text-muted-foreground hover:text-foreground" aria-label={show ? "Hide password" : "Show password"}>
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
    />
  );
}

export function passwordScore(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) s++;
  return s;
}

export function PasswordStrength({ value = "" }: { value?: string }) {
  const score = passwordScore(value);
  const labels = ["Too weak", "Weak", "Fair", "Good", "Strong"];
  const colors = ["bg-muted", "bg-danger", "bg-warning", "bg-info", "bg-success"];
  return (
    <div className="space-y-1.5" aria-live="polite">
      <div className="grid grid-cols-4 gap-1">
        {[1, 2, 3, 4].map((i) => <span key={i} className={cn("h-1 rounded-full transition-colors", i <= score ? colors[score] : "bg-muted")} />)}
      </div>
      <p className="text-xs text-muted-foreground">{value ? labels[score] : "Use 8+ characters with a mix of letters, numbers & symbols."}</p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h6c-.3 1.4-1 2.5-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8z" />
      <path fill="#34A853" d="M12 23c3 0 5.4-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2v2.8C3.8 20.5 7.6 23 12 23z" />
      <path fill="#FBBC05" d="M5.7 14.1c-.2-.7-.4-1.4-.4-2.1s.1-1.4.4-2.1V7.1H2C1.4 8.6 1 10.3 1 12s.4 3.4 1 4.9l3.7-2.8z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1C17.4 2.2 15 1 12 1 7.6 1 3.8 3.5 2 7.1l3.7 2.8C6.6 7.4 9.1 5.4 12 5.4z" />
    </svg>
  );
}
function MicrosoftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#F25022" d="M2 2h9.5v9.5H2z" /><path fill="#7FBA00" d="M12.5 2H22v9.5h-9.5z" /><path fill="#00A4EF" d="M2 12.5h9.5V22H2z" /><path fill="#FFB900" d="M12.5 12.5H22V22h-9.5z" />
    </svg>
  );
}

/** Social sign-in buttons (UI only). */
export function SocialButtons() {
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" onClick={() => toast.info("Connect Google OAuth in your auth provider")}><GoogleIcon /> Google</Button>
        <Button type="button" variant="outline" onClick={() => toast.info("Connect Microsoft OAuth in your auth provider")}><MicrosoftIcon /> Microsoft</Button>
      </div>
      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> or continue with email <span className="h-px flex-1 bg-border" />
      </div>
    </>
  );
}

/** 6-digit one-time-code input with auto-advance and paste support. */
export function OtpInput({ value, onChange, length = 6, invalid }: { value: string; onChange: (v: string) => void; length?: number; invalid?: boolean }) {
  const refs = React.useRef<Array<HTMLInputElement | null>>([]);
  const digits = value.padEnd(length, " ").slice(0, length).split("");
  const set = (i: number, d: string) => {
    const next = digits.map((c, idx) => (idx === i ? d : c)).join("").replace(/\s+$/, "");
    onChange(next.replace(/ /g, ""));
  };
  return (
    <div className="flex justify-between gap-2" onPaste={(e) => { const t = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length); if (t) { e.preventDefault(); onChange(t); refs.current[Math.min(t.length, length - 1)]?.focus(); } }}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={d.trim()}
          inputMode="numeric"
          maxLength={1}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={invalid || undefined}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "");
            if (!v) return;
            set(i, v.slice(-1));
            refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace") {
              if (d.trim()) set(i, " ");
              else refs.current[i - 1]?.focus();
            } else if (e.key === "ArrowLeft") refs.current[i - 1]?.focus();
            else if (e.key === "ArrowRight") refs.current[i + 1]?.focus();
          }}
          className="size-12 rounded-lg border border-input bg-surface text-center text-lg font-semibold tabular shadow-xs outline-none transition focus:border-ring focus:ring-[3px] focus:ring-ring/25 aria-invalid:border-danger sm:size-14"
        />
      ))}
    </div>
  );
}
