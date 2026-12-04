import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input, Textarea } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { FormField, FormSection } from "@/shared/components/forms/form-field";
import { Combobox, CurrencyInput, PhoneInput, TagInput } from "@/shared/components/forms/inputs";
import { FormActions } from "@/shared/components/crm/record-helpers";
import { COMPANY_STATUS, toOptions } from "@/shared/constants/status";
import { INDUSTRIES } from "@/shared/mocks/_seed";
import { useEntityOptions } from "@/shared/hooks/use-data";
import type { Company } from "@/shared/types";

export const companySchema = z.object({
  name: z.string().min(2, "Company name is required"),
  domain: z.string().regex(/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i, "Enter a domain like example.com"),
  industry: z.string().min(1, "Select an industry"),
  employees: z.number({ error: "Enter a number" }).int().min(1, "At least 1"),
  annualRevenue: z.number({ error: "Enter revenue" }).min(0),
  status: z.enum(["prospect", "active", "partner", "churned"]),
  phone: z.string().min(6, "Enter a phone number"),
  city: z.string().min(1, "City is required"),
  country: z.string().min(1, "Country is required"),
  ownerId: z.string().min(1),
  founded: z.number().int().min(1800).max(new Date().getFullYear()),
  description: z.string().max(500, "Keep it under 500 characters"),
  tags: z.array(z.string()),
});
export type CompanyFormValues = z.infer<typeof companySchema>;

const defaults: CompanyFormValues = {
  name: "", domain: "", industry: "", employees: 50, annualRevenue: 1000000, status: "prospect", phone: "",
  city: "", country: "Vietnam", ownerId: "u-1", founded: 2018, description: "", tags: [],
};

export function CompanyForm({ initial, onSubmit, submitLabel }: { initial?: Company; onSubmit: (v: CompanyFormValues) => Promise<void>; submitLabel: string }) {
  const opts = useEntityOptions();
  const { control, handleSubmit, formState } = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: initial ? { ...defaults, ...initial } : defaults,
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormSection title="Company profile" description="Name, website and industry.">
        <FormField control={control} name="name" label="Company name" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
        <FormField control={control} name="domain" label="Website domain" required render={(f, inv) => <Input {...f} aria-invalid={inv} placeholder="example.com" />} />
        <FormField control={control} name="industry" label="Industry" required render={(f, inv) => <Combobox id={f.id} value={f.value} onChange={f.onChange} invalid={inv} options={INDUSTRIES.map((i) => ({ value: i, label: i }))} />} />
        <FormField control={control} name="status" label="Status" render={(f) => <Select id={f.id} value={f.value} onValueChange={f.onChange} options={toOptions(COMPANY_STATUS)} />} />
        <FormField control={control} name="description" label="Description" className="sm:col-span-2" render={(f, inv) => <Textarea {...f} aria-invalid={inv} rows={3} />} />
      </FormSection>
      <FormSection title="Firmographics" description="Size and revenue help prioritise accounts.">
        <FormField control={control} name="employees" label="Employees" required render={(f, inv) => <Input type="number" min={1} value={f.value} onChange={(e) => f.onChange(e.target.valueAsNumber)} aria-invalid={inv} />} />
        <FormField control={control} name="annualRevenue" label="Annual revenue" render={(f, inv) => <CurrencyInput value={f.value} onChange={(v) => f.onChange(v ?? 0)} invalid={inv} />} />
        <FormField control={control} name="founded" label="Founded" render={(f, inv) => <Input type="number" value={f.value} onChange={(e) => f.onChange(e.target.valueAsNumber)} aria-invalid={inv} />} />
        <FormField control={control} name="ownerId" label="Account owner" render={(f) => <Combobox id={f.id} value={f.value} onChange={f.onChange} options={opts.users} />} />
      </FormSection>
      <FormSection title="Location & contact">
        <FormField control={control} name="phone" label="Phone" required render={(f, inv) => <PhoneInput id={f.id} value={f.value} onChange={f.onChange} invalid={inv} />} />
        <FormField control={control} name="city" label="City" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
        <FormField control={control} name="country" label="Country" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
        <FormField control={control} name="tags" label="Tags" render={(f) => <TagInput value={f.value} onChange={f.onChange} />} />
      </FormSection>
      <FormActions cancelHref={initial ? `/companies/${initial.id}` : "/companies"} submitting={formState.isSubmitting} submitLabel={submitLabel} />
    </form>
  );
}
