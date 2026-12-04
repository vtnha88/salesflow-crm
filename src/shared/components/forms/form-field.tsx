import * as React from "react";
import { Controller, type Control, type ControllerRenderProps, type FieldPath, type FieldValues } from "react-hook-form";
import { Label } from "@/shared/components/ui/primitives";
import { cn } from "@/shared/utils/cn";

/** Presentational field wrapper: label, hint, error. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  className,
  children,
}: {
  label?: React.ReactNode;
  htmlFor?: string;
  hint?: React.ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <Label htmlFor={htmlFor}>
          {label}
          {required && <span className="ml-0.5 text-danger">*</span>}
        </Label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

/**
 * React Hook Form connected field.
 *
 *   <FormField control={control} name="email" label="Email"
 *     render={(field, invalid) => <Input {...field} aria-invalid={invalid} />} />
 */
export function FormField<T extends FieldValues, N extends FieldPath<T>>({
  control,
  name,
  label,
  hint,
  required,
  className,
  render,
}: {
  control: Control<T>;
  name: N;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  required?: boolean;
  className?: string;
  render: (field: ControllerRenderProps<T, N> & { id: string }, invalid: boolean) => React.ReactNode;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field label={label} htmlFor={name} hint={hint} error={fieldState.error?.message} required={required} className={className}>
          {render({ ...field, id: name }, !!fieldState.error)}
        </Field>
      )}
    />
  );
}

/** Groups related fields into a titled card section. */
export function FormSection({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("grid gap-6 border-b py-8 first:pt-0 last:border-0 last:pb-0 lg:grid-cols-[260px_1fr]", className)}>
      <div>
        <h2 className="text-section-title">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );
}
