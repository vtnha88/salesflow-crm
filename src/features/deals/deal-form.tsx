import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { FormField, FormSection } from "@/shared/components/forms/form-field";
import { Combobox, CurrencyInput, MultiSelect, TagInput } from "@/shared/components/forms/inputs";
import { DatePicker } from "@/shared/components/forms/date-pickers";
import { RichTextEditor } from "@/shared/components/forms/rich-text-editor";
import { Slider } from "@/shared/components/forms/slider";
import { FormActions } from "@/shared/components/crm/record-helpers";
import { PRIORITY, toOptions } from "@/shared/constants/status";
import { SOURCES } from "@/shared/mocks/_seed";
import { useCollection, useEntityOptions } from "@/shared/hooks/use-data";
import type { Deal } from "@/shared/types";
import { addDays } from "date-fns";

export const dealSchema = z.object({
  title: z.string().min(3, "Deal name is required"),
  companyId: z.string().min(1, "Select a company"),
  contactId: z.string().min(1, "Select a contact"),
  ownerId: z.string().min(1, "Select an owner"),
  value: z.number({ error: "Enter a value" }).positive("Value must be greater than 0"),
  stageId: z.string().min(1),
  probability: z.number().min(0).max(100),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  source: z.enum(SOURCES),
  expectedCloseDate: z.string().min(1, "Pick a close date"),
  productIds: z.array(z.string()),
  description: z.string(),
  tags: z.array(z.string()),
});
export type DealFormValues = z.infer<typeof dealSchema>;

const defaults: DealFormValues = {
  title: "", companyId: "", contactId: "", ownerId: "u-1", value: 25000, stageId: "st-qualified", probability: 25, priority: "medium",
  source: "Website", expectedCloseDate: addDays(new Date(), 30).toISOString(), productIds: [], description: "", tags: [],
};

export function DealForm({ initial, onSubmit, submitLabel }: { initial?: Deal; onSubmit: (v: DealFormValues) => Promise<void>; submitLabel: string }) {
  const opts = useEntityOptions();
  const stages = useCollection("stages");
  const contacts = useCollection("contacts");
  const { control, handleSubmit, formState, watch, setValue } = useForm<DealFormValues>({
    resolver: zodResolver(dealSchema),
    defaultValues: initial ? { ...defaults, ...initial } : defaults,
  });
  const stageId = watch("stageId");
  const companyId = watch("companyId");

  // Keep probability in sync with the selected stage
  useEffect(() => {
    const st = stages.find((s) => s.id === stageId);
    if (st && (!initial || st.id !== initial.stageId)) setValue("probability", st.probability);
  }, [stageId, stages, setValue, initial]);

  const contactOptions = contacts
    .filter((c) => !companyId || c.companyId === companyId)
    .map((c) => opts.contacts.find((o) => o.value === c.id)!)
    .filter(Boolean);

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormSection title="Deal" description="What are you selling, to whom?">
        <FormField control={control} name="title" label="Deal name" required className="sm:col-span-2" render={(f, inv) => <Input {...f} aria-invalid={inv} placeholder="Acme – Annual Platform License" />} />
        <FormField control={control} name="companyId" label="Company" required render={(f, inv) => <Combobox id={f.id} value={f.value} onChange={f.onChange} invalid={inv} options={opts.companies} />} />
        <FormField control={control} name="contactId" label="Primary contact" required hint={companyId ? "Filtered by company" : undefined} render={(f, inv) => <Combobox id={f.id} value={f.value} onChange={f.onChange} invalid={inv} options={contactOptions.length ? contactOptions : opts.contacts} />} />
        <FormField control={control} name="productIds" label="Products" className="sm:col-span-2" render={(f) => <MultiSelect id={f.id} value={f.value} onChange={f.onChange} options={opts.products} placeholder="Attach products" />} />
      </FormSection>
      <FormSection title="Value & stage" description="Probability updates automatically when the stage changes.">
        <FormField control={control} name="value" label="Amount" required render={(f, inv) => <CurrencyInput value={f.value} onChange={(v) => f.onChange(v ?? 0)} invalid={inv} />} />
        <FormField control={control} name="expectedCloseDate" label="Expected close" required render={(f, inv) => <DatePicker value={f.value} onChange={(v) => f.onChange(v ?? "")} invalid={inv} />} />
        <FormField control={control} name="stageId" label="Stage" render={(f) => <Select id={f.id} value={f.value} onValueChange={f.onChange} options={opts.stages} />} />
        <FormField control={control} name="priority" label="Priority" render={(f) => <Select id={f.id} value={f.value} onValueChange={f.onChange} options={toOptions(PRIORITY)} />} />
        <FormField control={control} name="probability" label="Win probability (%)" className="sm:col-span-2" render={(f) => <Slider value={f.value} onChange={f.onChange} step={5} />} />
      </FormSection>
      <FormSection title="Details" description="Context for your team.">
        <FormField control={control} name="ownerId" label="Owner" render={(f) => <Combobox id={f.id} value={f.value} onChange={f.onChange} options={opts.users} />} />
        <FormField control={control} name="source" label="Source" render={(f) => <Select id={f.id} value={f.value} onValueChange={f.onChange} options={SOURCES.map((s) => ({ value: s, label: s }))} />} />
        <FormField control={control} name="description" label="Description" className="sm:col-span-2" render={(f) => <RichTextEditor value={f.value} onChange={f.onChange} placeholder="Requirements, decision process, competition…" />} />
        <FormField control={control} name="tags" label="Tags" className="sm:col-span-2" render={(f) => <TagInput value={f.value} onChange={f.onChange} />} />
      </FormSection>
      <FormActions cancelHref={initial ? `/deals/${initial.id}` : "/deals"} submitting={formState.isSubmitting} submitLabel={submitLabel} />
    </form>
  );
}
