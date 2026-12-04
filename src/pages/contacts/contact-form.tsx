import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { RadioGroup, RadioGroupItem, Label } from "@/shared/components/ui/primitives";
import { FormField, FormSection } from "@/shared/components/forms/form-field";
import { Combobox, PhoneInput, TagInput } from "@/shared/components/forms/inputs";
import { FileUpload } from "@/shared/components/forms/file-upload";
import { FormActions } from "@/shared/components/crm/record-helpers";
import { CONTACT_STATUS, toOptions } from "@/shared/constants/status";
import { SOURCES } from "@/shared/mocks/_seed";
import { useEntityOptions } from "@/shared/hooks/use-data";
import type { Contact } from "@/shared/types";

export const contactSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.email("Enter a valid email"),
  phone: z.string().min(6, "Enter a phone number"),
  title: z.string().min(2, "Job title is required"),
  companyId: z.string().min(1, "Select a company"),
  ownerId: z.string().min(1, "Select an owner"),
  status: z.enum(["active", "inactive", "lead"]),
  source: z.enum(SOURCES),
  city: z.string().min(1, "City is required"),
  country: z.string().min(1, "Country is required"),
  linkedin: z.string(),
  tags: z.array(z.string()),
});
export type ContactFormValues = z.infer<typeof contactSchema>;

const defaults: ContactFormValues = {
  firstName: "", lastName: "", email: "", phone: "", title: "", companyId: "", ownerId: "u-1", status: "active",
  source: "Referral", city: "", country: "Vietnam", linkedin: "", tags: [],
};

export function ContactForm({ initial, onSubmit, submitLabel }: { initial?: Contact; onSubmit: (v: ContactFormValues) => Promise<void>; submitLabel: string }) {
  const opts = useEntityOptions();
  const { control, handleSubmit, formState } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: initial ? { ...defaults, ...initial } : defaults,
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormSection title="Profile" description="Basic information about this person.">
        <div className="sm:col-span-2">
          <FileUpload accept="image/*" multiple={false} maxSizeMb={2} compact />
        </div>
        <FormField control={control} name="firstName" label="First name" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
        <FormField control={control} name="lastName" label="Last name" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
        <FormField control={control} name="title" label="Job title" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
        <FormField control={control} name="companyId" label="Company" required render={(f, inv) => <Combobox id={f.id} value={f.value} onChange={f.onChange} invalid={inv} options={opts.companies} placeholder="Select company" />} />
      </FormSection>
      <FormSection title="Contact" description="How to reach them.">
        <FormField control={control} name="email" label="Email" required render={(f, inv) => <Input {...f} type="email" aria-invalid={inv} />} />
        <FormField control={control} name="phone" label="Phone" required render={(f, inv) => <PhoneInput id={f.id} value={f.value} onChange={f.onChange} invalid={inv} />} />
        <FormField control={control} name="city" label="City" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
        <FormField control={control} name="country" label="Country" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
        <FormField control={control} name="linkedin" label="LinkedIn" className="sm:col-span-2" render={(f) => <Input {...f} placeholder="linkedin.com/in/username" />} />
      </FormSection>
      <FormSection title="CRM" description="Ownership and segmentation.">
        <FormField
          control={control}
          name="status"
          label="Status"
          className="sm:col-span-2"
          render={(f) => (
            <RadioGroup value={f.value} onValueChange={f.onChange} className="flex flex-wrap gap-4">
              {toOptions(CONTACT_STATUS).map((o) => (
                <div key={o.value} className="flex items-center gap-2">
                  <RadioGroupItem id={`st-${o.value}`} value={o.value} />
                  <Label htmlFor={`st-${o.value}`} className="font-normal">{o.label}</Label>
                </div>
              ))}
            </RadioGroup>
          )}
        />
        <FormField control={control} name="ownerId" label="Owner" render={(f) => <Combobox id={f.id} value={f.value} onChange={f.onChange} options={opts.users} />} />
        <FormField control={control} name="source" label="Source" render={(f) => <Select id={f.id} value={f.value} onValueChange={f.onChange} options={SOURCES.map((s) => ({ value: s, label: s }))} />} />
        <FormField control={control} name="tags" label="Tags" className="sm:col-span-2" render={(f) => <TagInput value={f.value} onChange={f.onChange} />} />
      </FormSection>
      <FormActions cancelHref={initial ? `/contacts/${initial.id}` : "/contacts"} submitting={formState.isSubmitting} submitLabel={submitLabel} />
    </form>
  );
}
