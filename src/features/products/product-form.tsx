import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { RadioGroup, RadioGroupItem, Label } from "@/shared/components/ui/primitives";
import { FormField, FormSection } from "@/shared/components/forms/form-field";
import { Combobox, CurrencyInput, TagInput } from "@/shared/components/forms/inputs";
import { RichTextEditor } from "@/shared/components/forms/rich-text-editor";
import { FileUpload } from "@/shared/components/forms/file-upload";
import { FormActions } from "@/shared/components/crm/record-helpers";
import { BILLING_CYCLE, PRODUCT_STATUS, toOptions } from "@/shared/constants/status";
import type { Product } from "@/shared/types";
import { formatCurrency } from "@/shared/utils/format";

const CATEGORIES = ["Subscription", "Add-on", "Services", "Support", "Security", "Platform", "Usage"].map((c) => ({ value: c, label: c }));

export const productSchema = z
  .object({
    name: z.string().min(2, "Product name is required"),
    sku: z.string().regex(/^[A-Z0-9-]{4,}$/, "Use 4+ uppercase letters, digits or dashes"),
    category: z.string().min(1, "Choose a category"),
    price: z.number({ error: "Enter a price" }).positive("Price must be greater than 0"),
    cost: z.number({ error: "Enter a cost" }).min(0),
    billing: z.enum(["one_time", "monthly", "yearly"]),
    status: z.enum(["active", "draft", "archived"]),
    description: z.string(),
    features: z.array(z.string()),
  })
  .refine((v) => v.cost <= v.price, { message: "Cost cannot exceed price", path: ["cost"] });
export type ProductFormValues = z.infer<typeof productSchema>;

const defaults: ProductFormValues = { name: "", sku: "", category: "", price: 49, cost: 10, billing: "monthly", status: "draft", description: "", features: [] };

export function ProductForm({ initial, onSubmit, submitLabel }: { initial?: Product; onSubmit: (v: ProductFormValues) => Promise<void>; submitLabel: string }) {
  const { control, handleSubmit, formState } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: initial ? { ...defaults, ...initial } : defaults,
  });
  const [price, cost] = useWatch({ control, name: ["price", "cost"] });
  const margin = price ? Math.round(((price - (cost ?? 0)) / price) * 100) : 0;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormSection title="Basic information" description="How the product appears in quotes and deals.">
        <FormField control={control} name="name" label="Product name" required render={(f, inv) => <Input {...f} aria-invalid={inv} />} />
        <FormField control={control} name="sku" label="SKU" required render={(f, inv) => <Input {...f} onChange={(e) => f.onChange(e.target.value.toUpperCase())} aria-invalid={inv} className="font-mono" placeholder="SF-ADD-031" />} />
        <FormField control={control} name="category" label="Category" required render={(f, inv) => <Combobox id={f.id} value={f.value} onChange={f.onChange} invalid={inv} options={CATEGORIES} />} />
        <FormField control={control} name="status" label="Status" render={(f) => <Select id={f.id} value={f.value} onValueChange={f.onChange} options={toOptions(PRODUCT_STATUS)} />} />
        <FormField control={control} name="description" label="Description" className="sm:col-span-2" render={(f) => <RichTextEditor value={f.value} onChange={f.onChange} minHeight={110} />} />
      </FormSection>
      <FormSection title="Pricing" description="Margin is calculated automatically.">
        <FormField control={control} name="price" label="Price" required render={(f, inv) => <CurrencyInput value={f.value} onChange={(v) => f.onChange(v ?? 0)} invalid={inv} />} />
        <FormField control={control} name="cost" label="Cost" render={(f, inv) => <CurrencyInput value={f.value} onChange={(v) => f.onChange(v ?? 0)} invalid={inv} />} />
        <FormField
          control={control}
          name="billing"
          label="Billing cycle"
          render={(f) => (
            <RadioGroup value={f.value} onValueChange={f.onChange} className="flex flex-wrap gap-4 pt-1">
              {toOptions(BILLING_CYCLE).map((o) => (
                <div key={o.value} className="flex items-center gap-2">
                  <RadioGroupItem id={`b-${o.value}`} value={o.value} />
                  <Label htmlFor={`b-${o.value}`} className="font-normal">{o.label}</Label>
                </div>
              ))}
            </RadioGroup>
          )}
        />
        <div className="rounded-lg border bg-surface-muted/60 p-3">
          <p className="text-xs text-muted-foreground">Gross margin</p>
          <p className={margin >= 50 ? "text-lg font-semibold text-success tabular" : "text-lg font-semibold text-warning tabular"}>
            {margin}% <span className="text-xs font-normal text-muted-foreground">({formatCurrency((price ?? 0) - (cost ?? 0))} per unit)</span>
          </p>
        </div>
      </FormSection>
      <FormSection title="Media & features">
        <div className="sm:col-span-2"><FileUpload accept="image/*" maxSizeMb={5} compact /></div>
        <FormField control={control} name="features" label="Key features" hint="Press Enter to add each feature" className="sm:col-span-2" render={(f) => <TagInput value={f.value} onChange={f.onChange} placeholder="e.g. Unlimited pipelines" />} />
      </FormSection>
      <FormActions cancelHref={initial ? `/products/${initial.id}` : "/products"} submitting={formState.isSubmitting} submitLabel={submitLabel} />
    </form>
  );
}
