import { Link, useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Checkbox, Label } from "@/shared/components/ui/primitives";
import { Select } from "@/shared/components/ui/select";
import { FormField } from "@/shared/components/forms/form-field";
import { authService } from '@/shared/services';
import { useDocumentTitle } from "@/shared/hooks/use-misc";
import { AuthHeading, PasswordInput, PasswordStrength, SocialButtons } from "./auth-shared";

const schema = z.object({
  name: z.string().min(2, "Enter your full name"),
  email: z.email("Enter a valid work email"),
  company: z.string().min(2, "Company name is required"),
  teamSize: z.string().min(1, "Select team size"),
  password: z.string().min(8, "At least 8 characters").regex(/[A-Z]/, "Include an uppercase letter").regex(/\d/, "Include a number"),
  terms: z.literal(true, { error: "You must accept the terms" }),
});
type Values = z.infer<typeof schema>;

export function RegisterPage() {
  useDocumentTitle("Create account");
  const navigate = useNavigate();
  const { control, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", company: "", teamSize: "", password: "", terms: false as unknown as true },
  });
  const pw = useWatch({ control, name: "password" });
  const submit = handleSubmit(async (v) => {
    await authService.register(v);
    toast.success("Account created – check your inbox");
    navigate("/auth/verify-email");
  });

  return (
    <>
      <AuthHeading title="Create your account" description="Start a 14-day trial. No credit card required." />
      <SocialButtons />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <FormField control={control} name="name" label="Full name" render={(f, inv) => <Input {...f} autoComplete="name" aria-invalid={inv} placeholder="Trần Minh Anh" />} />
        <FormField control={control} name="email" label="Work email" render={(f, inv) => <Input {...f} type="email" autoComplete="email" aria-invalid={inv} placeholder="you@company.com" />} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField control={control} name="company" label="Company" render={(f, inv) => <Input {...f} autoComplete="organization" aria-invalid={inv} />} />
          <FormField
            control={control}
            name="teamSize"
            label="Team size"
            render={(f, inv) => <Select value={f.value} onValueChange={f.onChange} invalid={inv} placeholder="Select" options={["1–5", "6–20", "21–50", "51–200", "200+"].map((s) => ({ value: s, label: s }))} />}
          />
        </div>
        <FormField control={control} name="password" label="Password" render={(f, inv) => <PasswordInput {...f} autoComplete="new-password" aria-invalid={inv} />} />
        <PasswordStrength value={pw} />
        <FormField
          control={control}
          name="terms"
          render={(f) => (
            <div className="flex items-start gap-2">
              <Checkbox id="terms" checked={!!f.value} onCheckedChange={(v) => f.onChange(!!v)} className="mt-0.5" />
              <Label htmlFor="terms" className="font-normal leading-snug text-muted-foreground">
                I agree to the <a href="#terms" className="text-primary hover:underline">Terms of Service</a> and <a href="#privacy" className="text-primary hover:underline">Privacy Policy</a>
              </Label>
            </div>
          )}
        />
        <Button type="submit" className="w-full" size="lg" loading={formState.isSubmitting}>Create account</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account? <Link to="/auth/login" className="font-medium text-primary hover:underline">Sign in</Link>
      </p>
    </>
  );
}
