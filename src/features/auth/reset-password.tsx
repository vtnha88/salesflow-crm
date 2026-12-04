import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, LockKeyhole } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { FormField } from "@/shared/components/forms/form-field";
import { authService } from '@/shared/services';
import { useDocumentTitle } from "@/shared/hooks/use-misc";
import { AuthHeading, PasswordInput, PasswordStrength } from "./auth-shared";

const schema = z
  .object({
    password: z.string().min(8, "At least 8 characters").regex(/[A-Z]/, "Include an uppercase letter").regex(/\d/, "Include a number"),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords don't match", path: ["confirm"] });

export function ResetPasswordPage() {
  useDocumentTitle("Reset password");
  const [done, setDone] = useState(false);
  const { control, handleSubmit, formState } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { password: "", confirm: "" } });
  const pw = useWatch({ control, name: "password" });
  const submit = handleSubmit(async (v) => {
    await authService.resetPassword("token", v.password);
    setDone(true);
  });

  if (done)
    return (
      <>
        <AuthHeading icon={<CheckCircle2 />} title="Password updated" description="Your password has been changed. You can now sign in with your new password." />
        <Button asChild className="w-full" size="lg"><Link to="/auth/login">Continue to sign in</Link></Button>
      </>
    );

  return (
    <>
      <AuthHeading icon={<LockKeyhole />} title="Set a new password" description="Your new password must be different from previously used passwords." />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <FormField control={control} name="password" label="New password" render={(f, inv) => <PasswordInput {...f} autoComplete="new-password" aria-invalid={inv} />} />
        <PasswordStrength value={pw} />
        <FormField control={control} name="confirm" label="Confirm password" render={(f, inv) => <PasswordInput {...f} autoComplete="new-password" aria-invalid={inv} />} />
        <Button type="submit" className="w-full" size="lg" loading={formState.isSubmitting}>Reset password</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground"><Link to="/auth/login" className="font-medium text-primary hover:underline">Back to sign in</Link></p>
    </>
  );
}
