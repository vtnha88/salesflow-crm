import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Checkbox, Label } from "@/shared/components/ui/primitives";
import { Alert } from "@/shared/components/ui/feedback";
import { FormField } from "@/shared/components/forms/form-field";
import { authService } from '@/shared/services';
import { useDocumentTitle } from "@/shared/hooks/use-misc";
import { AuthHeading, PasswordInput, SocialButtons } from "./auth-shared";

const schema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean(),
});
type Values = z.infer<typeof schema>;

export function LoginPage() {
  useDocumentTitle("Sign in");
  const navigate = useNavigate();
  const [error, setError] = useState<string>();
  const { control, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "alex.morgan@salesflow.io", password: "demo1234", remember: true },
  });
  const submit = handleSubmit(async (v) => {
    setError(undefined);
    try {
      await authService.login(v.email, v.password);
      toast.success("Welcome back!");
      navigate("/dashboards/sales");
    } catch (e) {
      setError((e as Error).message);
    }
  });

  return (
    <>
      <AuthHeading title="Welcome back" description="Sign in to your SalesFlow workspace." />
      <SocialButtons />
      {error && <Alert variant="danger" className="mb-4" title={error}>Tip: any password except “wrong” works in the demo.</Alert>}
      <form onSubmit={submit} className="space-y-4" noValidate>
        <FormField control={control} name="email" label="Email" render={(f, inv) => <Input {...f} type="email" autoComplete="email" aria-invalid={inv} />} />
        <FormField
          control={control}
          name="password"
          label={
            <span className="flex w-full items-center justify-between">
              Password
              <Link to="/auth/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link>
            </span>
          }
          render={(f, inv) => <PasswordInput {...f} autoComplete="current-password" aria-invalid={inv} />}
        />
        <FormField
          control={control}
          name="remember"
          render={(f) => (
            <div className="flex items-center gap-2">
              <Checkbox id="remember" checked={f.value} onCheckedChange={(v) => f.onChange(!!v)} />
              <Label htmlFor="remember" className="font-normal">Keep me signed in for 30 days</Label>
            </div>
          )}
        />
        <Button type="submit" className="w-full" size="lg" loading={formState.isSubmitting}>Sign in</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don't have an account? <Link to="/auth/register" className="font-medium text-primary hover:underline">Create one</Link>
      </p>
    </>
  );
}
