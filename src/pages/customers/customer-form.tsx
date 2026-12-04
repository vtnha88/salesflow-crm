import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { FormField, FormSection } from "@/shared/components/forms/form-field";
import { Combobox, CurrencyInput, PhoneInput } from "@/shared/components/forms/inputs";
import { DatePicker } from "@/shared/components/forms/date-pickers";
import { Slider } from "@/shared/components/forms/slider";
import { FormActions } from "@/shared/components/crm/record-helpers";
import { CUSTOMER_STATUS, toOptions } from "@/shared/constants/status";
import { useEntityOptions } from "@/shared/hooks/use-data";
import type { Customer, CustomerPlan } from "@/shared/types";
import { addYears } from "date-fns";
import { cn } from "@/shared/utils/cn";

const PLANS: { value: CustomerPlan; price: string; desc: string }[] = [
  { value: "Starter", price: "$29/seat", desc: "Small teams" },
  { value: "Growth", price: "$79/seat", desc: "Scaling teams" },
  { value: "Business", price: "$149/seat", desc: "Multi-team" },
  { value: "Enterprise", price: "Custom", desc: "Advanced security" },
];

export const customerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.email("Enter a valid email"),
  phone: z.string().min(6, "Enter a phone number"),
  companyId: z.string().min(1, "Select a company"),
  contactId: z.string().min(1, "Select a primary contact"),
  ownerId: z.string().min(1),
  plan: z.enum(["Starter", "Growth", "Business", "Enterprise"]),
  status: z.enum(["active", "onboarding", "at_risk", "churned"]),
  mrr: z.number({ error: "Enter MRR" }).min(0),
  seats: z.number().int().min(1, "At least 1 seat"),
  healthScore: z.number().min(0).max(100),
  customerSince: z.string(),
  renewalDate: z.string(),
  country: z.string().min(1, "Country is required"),
});
export type CustomerFormValues = z.infer<typeof customerSchema>;

const defaults: CustomerFormValues = {
  name: "", email: "", phone: "", companyId: "", contactId: "", ownerId: "u-9", plan: "Growth", status: "onboarding",
  mrr: 790, seats: 10, healthScore: 70, customerSince: new Date().toISOString(), renewalDate: addYears(new Date(), 1).toISOString(), country: "Vietnam",
};

export function CustomerForm({ initial, onSubmit, submitLabel }: { initial?: Customer; onSubmit: (v: CustomerFormValues) => Promise<void>; submitLabel: string }) {
  const opts = useEntityOptions();
  const { control, handleSubmit, formState } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: initial ? { ...defaults, ...initial } : defaults,
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormSection title="Account" description="Who is the customer?">
        <FormField control={control} name="name" label="Customer name" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
        <FormField control={control} name="companyId" label="Company" required render={(f, inv) => <Combobox id={f.id} value={f.value} onChange={f.onChange} invalid={inv} options={opts.companies} />} />
        <FormField control={control} name="contactId" label="Primary contact" required render={(f, inv) => <Combobox id={f.id} value={f.value} onChange={f.onChange} invalid={inv} options={opts.contacts} />} />
        <FormField control={control} name="email" label="Billing email" required render={(f, inv) => <Input {...f} type="email" aria-invalid={inv} />} />
        <FormField control={control} name="phone" label="Phone" required render={(f, inv) => <PhoneInput id={f.id} value={f.value} onChange={f.onChange} invalid={inv} />} />
        <FormField control={control} name="country" label="Country" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
      </FormSection>
      <FormSection title="Subscription" description="Plan, seats and billing.">
        <FormField
          control={control}
          name="plan"
          label="Plan"
          className="sm:col-span-2"
          render={(f) => (
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              {PLANS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => f.onChange(p.value)}
                  className={cn("rounded-lg border p-3 text-left transition hover:border-ring/50", f.value === p.value && "border-primary bg-primary-soft ring-1 ring-primary")}
                >
                  <span className="block text-sm font-semibold">{p.value}</span>
                  <span className="block text-xs text-muted-foreground">{p.price} · {p.desc}</span>
                </button>
              ))}
            </div>
          )}
        />
        <FormField control={control} name="mrr" label="MRR" required render={(f, inv) => <CurrencyInput value={f.value} onChange={(v) => f.onChange(v ?? 0)} invalid={inv} />} />
        <FormField control={control} name="seats" label="Seats" render={(f, inv) => <Input type="number" min={1} value={f.value} onChange={(e) => f.onChange(e.target.valueAsNumber)} aria-invalid={inv} />} />
        <FormField control={control} name="customerSince" label="Customer since" render={(f) => <DatePicker value={f.value} onChange={(v) => f.onChange(v ?? f.value)} />} />
        <FormField control={control} name="renewalDate" label="Renewal date" render={(f) => <DatePicker value={f.value} onChange={(v) => f.onChange(v ?? f.value)} />} />
      </FormSection>
      <FormSection title="Success" description="Lifecycle and health.">
        <FormField control={control} name="status" label="Status" render={(f) => <Select id={f.id} value={f.value} onValueChange={f.onChange} options={toOptions(CUSTOMER_STATUS)} />} />
        <FormField control={control} name="ownerId" label="Customer success manager" render={(f) => <Combobox id={f.id} value={f.value} onChange={f.onChange} options={opts.users} />} />
        <FormField control={control} name="healthScore" label="Health score" className="sm:col-span-2" render={(f) => <Slider value={f.value} onChange={f.onChange} />} />
      </FormSection>
      <FormActions cancelHref={initial ? `/customers/${initial.id}` : "/customers"} submitting={formState.isSubmitting} submitLabel={submitLabel} />
    </form>
  );
}
