import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, KeyRound, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { FormField } from "@/shared/components/forms/form-field";
import { authService } from '@/shared/services';
import { useDocumentTitle } from "@/shared/hooks/use-misc";
import { AuthHeading } from "./auth-shared";

const schema = z.object({ email: z.email("Enter the email you signed up with") });

export function ForgotPasswordPage() {
  useDocumentTitle("Forgot password");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { email: "" } });
  const submit = handleSubmit(async (v) => {
    await authService.requestPasswordReset(v.email);
    setSentTo(v.email);
  });

  if (sentTo)
    return (
      <>
        <AuthHeading icon={<MailCheck />} title="Check your email" description={<>We sent a password reset link to <b className="text-foreground">{sentTo}</b>. It expires in 30 minutes.</>} />
        <Button asChild className="w-full" size="lg"><Link to="/auth/reset-password">Open reset link (demo)</Link></Button>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Didn't receive it?{" "}
          <button onClick={() => toast.success("Reset email re-sent")} className="font-medium text-primary hover:underline">Resend email</button>
        </p>
        <Button asChild variant="ghost" className="mt-4 w-full"><Link to="/auth/login"><ArrowLeft /> Back to sign in</Link></Button>
      </>
    );

  return (
    <>
      <AuthHeading icon={<KeyRound />} title="Forgot your password?" description="Enter your email and we'll send you a link to reset it." />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <FormField control={control} name="email" label="Email" render={(f, inv) => <Input {...f} type="email" autoComplete="email" aria-invalid={inv} autoFocus />} />
        <Button type="submit" className="w-full" size="lg" loading={formState.isSubmitting}>Send reset link</Button>
      </form>
      <Button asChild variant="ghost" className="mt-4 w-full"><Link to="/auth/login"><ArrowLeft /> Back to sign in</Link></Button>
    </>
  );
}
