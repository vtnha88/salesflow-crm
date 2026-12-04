import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MailOpen } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { authService } from '@/shared/services';
import { useDocumentTitle } from "@/shared/hooks/use-misc";
import { AuthHeading, OtpInput } from "./auth-shared";

export function VerifyEmailPage() {
  useDocumentTitle("Verify email");
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(30);

  useEffect(() => {
    if (!cooldown) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const verify = async () => {
    setLoading(true);
    setError(false);
    try {
      await authService.verifyEmail(code);
      toast.success("Email verified");
      navigate("/dashboards/sales");
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthHeading icon={<MailOpen />} title="Verify your email" description={<>We sent a 6-digit code to <b className="text-foreground">alex.morgan@salesflow.io</b>. Enter it below to activate your account.</>} />
      <OtpInput value={code} onChange={(v) => { setCode(v); setError(false); }} invalid={error} />
      {error && <p className="mt-2 text-xs font-medium text-danger">That code isn't valid. Please try again.</p>}
      <Button className="mt-6 w-full" size="lg" disabled={code.length !== 6} loading={loading} onClick={verify}>Verify email</Button>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Didn't get a code?{" "}
        {cooldown ? (
          <span className="tabular">Resend in {cooldown}s</span>
        ) : (
          <button className="font-medium text-primary hover:underline" onClick={() => { setCooldown(30); toast.success("A new code has been sent"); }}>Resend code</button>
        )}
      </p>
      <p className="mt-2 text-center text-sm"><Link to="/auth/login" className="text-muted-foreground hover:text-foreground">Use a different account</Link></p>
    </>
  );
}
