import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input, Textarea } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { FormField, FormSection } from "@/shared/components/forms/form-field";
import { Combobox, CurrencyInput, PhoneInput, TagInput } from "@/shared/components/forms/inputs";
import { FormActions } from "@/shared/components/crm/record-helpers";
import { Slider } from "@/shared/components/forms/slider";
import { LEAD_STATUS, toOptions } from "@/shared/constants/status";
import { INDUSTRIES, LOCATIONS, SOURCES } from "@/shared/mocks/_seed";
import { useEntityOptions } from "@/shared/hooks/use-data";
import type { Lead } from "@/shared/types";

export const leadSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.email("Enter a valid email address"),
  phone: z.string().min(6, "Enter a phone number"),
  title: z.string().min(2, "Job title is required"),
  companyName: z.string().min(2, "Company is required"),
  industry: z.string().min(1, "Select an industry"),
  source: z.enum(SOURCES),
  status: z.enum(["new", "contacted", "qualified", "proposal", "unqualified", "converted"]),
  score: z.number().min(0).max(100),
  estimatedValue: z.number({ error: "Enter a value" }).min(0, "Must be positive"),
  ownerId: z.string().min(1, "Choose an owner"),
  city: z.string().min(1, "City is required"),
  country: z.string().min(1, "Country is required"),
  tags: z.array(z.string()),
  notes: z.string(),
});
export type LeadFormValues = z.infer<typeof leadSchema>;

export const leadDefaults: LeadFormValues = {
  name: "", email: "", phone: "", title: "", companyName: "", industry: "", source: "Website", status: "new",
  score: 50, estimatedValue: 10000, ownerId: "u-1", city: "", country: "Vietnam", tags: [], notes: "",
};

const countries = Array.from(new Set(LOCATIONS.map((l) => l.country))).map((c) => ({ value: c, label: c }));

export function LeadForm({ initial, onSubmit, submitLabel }: { initial?: Lead; onSubmit: (v: LeadFormValues) => Promise<void>; submitLabel: string }) {
  const opts = useEntityOptions();
  const { control, handleSubmit, formState } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema),
    defaultValues: initial ? { ...leadDefaults, ...initial } : leadDefaults,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormSection title="Contact details" description="Who is this lead and how can we reach them?">
        <FormField control={control} name="name" label="Full name" required render={(f, inv) => <Input {...f} aria-invalid={inv} placeholder="Nguyễn Văn An" />} />
        <FormField control={control} name="title" label="Job title" required render={(f, inv) => <Input {...f} aria-invalid={inv} placeholder="Head of Sales" />} />
        <FormField control={control} name="email" label="Email" required render={(f, inv) => <Input {...f} type="email" aria-invalid={inv} placeholder="name@company.com" />} />
        <FormField control={control} name="phone" label="Phone" required render={(f, inv) => <PhoneInput id={f.id} value={f.value} onChange={f.onChange} onBlur={f.onBlur} invalid={inv} />} />
      </FormSection>

      <FormSection title="Company" description="Organization and location.">
        <FormField control={control} name="companyName" label="Company name" required render={(f, inv) => <Input {...f} aria-invalid={inv} placeholder="Acme Inc." />} />
        <FormField
          control={control}
          name="industry"
          label="Industry"
          required
          render={(f, inv) => <Combobox id={f.id} value={f.value} onChange={f.onChange} invalid={inv} placeholder="Select industry" options={INDUSTRIES.map((i) => ({ value: i, label: i }))} />}
        />
        <FormField control={control} name="city" label="City" required render={(f, inv) => <Input {...f} aria-invalid={inv} placeholder="Ho Chi Minh City" />} />
        <FormField control={control} name="country" label="Country" required render={(f, inv) => <Combobox id={f.id} value={f.value} onChange={f.onChange} invalid={inv} options={countries} />} />
      </FormSection>

      <FormSection title="Qualification" description="Status, scoring and estimated deal value.">
        <FormField control={control} name="status" label="Status" render={(f) => <Select id={f.id} value={f.value} onValueChange={f.onChange} options={toOptions(LEAD_STATUS)} />} />
        <FormField control={control} name="source" label="Source" render={(f) => <Select id={f.id} value={f.value} onValueChange={f.onChange} options={SOURCES.map((s) => ({ value: s, label: s }))} />} />
        <FormField control={control} name="estimatedValue" label="Estimated value" required render={(f, inv) => <CurrencyInput id={f.id} value={f.value} onChange={(v) => f.onChange(v ?? 0)} invalid={inv} />} />
        <FormField control={control} name="ownerId" label="Owner" required render={(f, inv) => <Combobox id={f.id} value={f.value} onChange={f.onChange} invalid={inv} options={opts.users} />} />
        <FormField
          control={control}
          name="score"
          label="Lead score"
          className="sm:col-span-2"
          hint="0 = cold, 100 = ready to buy"
          render={(f) => <Slider value={f.value} onChange={f.onChange} />}
        />
      </FormSection>

      <FormSection title="Additional info" description="Tags and internal notes.">
        <FormField control={control} name="tags" label="Tags" className="sm:col-span-2" render={(f) => <TagInput value={f.value} onChange={f.onChange} />} />
        <FormField control={control} name="notes" label="Notes" className="sm:col-span-2" render={(f) => <Textarea {...f} rows={4} placeholder="Context, needs, timeline…" />} />
      </FormSection>

      <FormActions cancelHref={initial ? `/leads/${initial.id}` : "/leads"} submitting={formState.isSubmitting} submitLabel={submitLabel} />
    </form>
  );
}
