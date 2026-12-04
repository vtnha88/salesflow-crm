/**
 * Specialised input controls: Currency, Phone, Tags, MultiSelect, Combobox.
 * All are controlled (value / onChange) so they plug into React Hook Form.
 */
import * as React from "react";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { Input, inputBase } from "@/shared/components/ui/input";
import { Badge } from "@/shared/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/primitives";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/shared/components/ui/command";
import { cn } from "@/shared/utils/cn";

/* ---------------- Currency ---------------- */
export function CurrencyInput({
  value,
  onChange,
  currency = "USD",
  invalid,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "onChange"> & {
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  currency?: string;
  invalid?: boolean;
}) {
  const [text, setText] = React.useState(value != null ? value.toLocaleString("en-US") : "");
  React.useEffect(() => {
    const parsed = Number(text.replace(/[^0-9.]/g, ""));
    if (value !== (text === "" ? undefined : parsed)) setText(value != null ? value.toLocaleString("en-US") : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const symbol = currency === "VND" ? "₫" : currency === "EUR" ? "€" : "$";
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{symbol}</span>
      <Input
        inputMode="decimal"
        value={text}
        aria-invalid={invalid || undefined}
        className="pl-7 pr-14 tabular"
        onChange={(e) => {
          const raw = e.target.value.replace(/[^0-9.]/g, "");
          const num = raw === "" ? undefined : Number(raw);
          setText(raw === "" ? "" : Number.isNaN(num) ? raw : Number(raw).toLocaleString("en-US", { maximumFractionDigits: 2 }) + (raw.endsWith(".") ? "." : ""));
          onChange(num !== undefined && !Number.isNaN(num) ? num : undefined);
        }}
        {...props}
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-muted-foreground">{currency}</span>
    </div>
  );
}

/* ---------------- Phone ---------------- */
const COUNTRY_CODES = [
  { code: "+84", flag: "🇻🇳", name: "Vietnam" },
  { code: "+1", flag: "🇺🇸", name: "United States" },
  { code: "+44", flag: "🇬🇧", name: "United Kingdom" },
  { code: "+65", flag: "🇸🇬", name: "Singapore" },
  { code: "+81", flag: "🇯🇵", name: "Japan" },
  { code: "+49", flag: "🇩🇪", name: "Germany" },
  { code: "+61", flag: "🇦🇺", name: "Australia" },
  { code: "+91", flag: "🇮🇳", name: "India" },
];

export function PhoneInput({
  value,
  onChange,
  invalid,
  id,
  onBlur,
}: {
  value: string;
  onChange: (v: string) => void;
  invalid?: boolean;
  id?: string;
  onBlur?: () => void;
}) {
  const match = COUNTRY_CODES.find((c) => value?.startsWith(c.code + " ")) ?? null;
  const [code, setCode] = React.useState(match?.code ?? "+84");
  const local = match ? value.slice(match.code.length + 1) : value ?? "";
  const current = COUNTRY_CODES.find((c) => c.code === code)!;
  return (
    <div className="flex">
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(inputBase, "h-9 w-auto shrink-0 gap-1.5 rounded-r-none border-r-0 px-2.5")}
            aria-label="Country code"
          >
            <span className="text-base leading-none">{current.flag}</span>
            <span className="text-sm tabular">{current.code}</span>
            <ChevronsUpDown className="size-3.5 text-muted-foreground" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-60 p-0">
          <Command>
            <CommandInput placeholder="Search country" />
            <CommandList>
              <CommandEmpty>No country.</CommandEmpty>
              <CommandGroup>
                {COUNTRY_CODES.map((c) => (
                  <CommandItem
                    key={c.code}
                    value={`${c.name} ${c.code}`}
                    onSelect={() => {
                      setCode(c.code);
                      onChange(local ? `${c.code} ${local}` : "");
                    }}
                  >
                    <span>{c.flag}</span> {c.name}
                    <span className="ml-auto text-xs text-muted-foreground">{c.code}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <Input
        id={id}
        type="tel"
        value={local}
        onBlur={onBlur}
        aria-invalid={invalid || undefined}
        placeholder="912 345 678"
        className="rounded-l-none"
        onChange={(e) => {
          const v = e.target.value.replace(/[^\d\s()-]/g, "");
          onChange(v ? `${code} ${v}` : "");
        }}
      />
    </div>
  );
}

/* ---------------- Tags ---------------- */
export function TagInput({ value, onChange, placeholder = "Add tag and press Enter" }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [text, setText] = React.useState("");
  const add = () => {
    const t = text.trim();
    if (t && !value.includes(t)) onChange([...value, t]);
    setText("");
  };
  return (
    <div className={cn(inputBase, "flex min-h-9 flex-wrap items-center gap-1.5 px-2 py-1.5 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25")}>
      {value.map((t) => (
        <Badge key={t} variant="neutral" className="gap-1 pr-1">
          {t}
          <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} className="rounded-sm hover:text-foreground" aria-label={`Remove ${t}`}>
            <X className="size-3" />
          </button>
        </Badge>
      ))}
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          } else if (e.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={add}
        placeholder={value.length ? "" : placeholder}
        className="min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

/* ---------------- Combobox (single, searchable) ---------------- */
export interface ComboOption {
  value: string;
  label: string;
  description?: string;
}

export function Combobox({
  value,
  onChange,
  options,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  invalid,
  id,
}: {
  value: string | undefined;
  onChange: (v: string) => void;
  options: ComboOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  invalid?: boolean;
  id?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const selected = options.find((o) => o.value === value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-invalid={invalid || undefined}
          className={cn(inputBase, "h-9 items-center justify-between gap-2 px-3 text-left", !selected && "text-muted-foreground")}
        >
          <span className="truncate">{selected?.label ?? placeholder}</span>
          <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] min-w-56 p-0">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>No results.</CommandEmpty>
            <CommandGroup>
              {options.map((o) => (
                <CommandItem
                  key={o.value}
                  value={`${o.label} ${o.value}`}
                  onSelect={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                >
                  <span className="flex-1 truncate">{o.label}</span>
                  {o.value === value && <Check className="!text-primary" />}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

/* ---------------- Multi-select ---------------- */
export function MultiSelect({
  value,
  onChange,
  options,
  placeholder = "Select…",
  id,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  options: ComboOption[];
  placeholder?: string;
  id?: string;
}) {
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const selected = options.filter((o) => value.includes(o.value));
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button id={id} type="button" className={cn(inputBase, "min-h-9 flex-wrap items-center gap-1 px-2 py-1 text-left")}>
          {selected.length === 0 && <span className="px-1 text-muted-foreground">{placeholder}</span>}
          {selected.map((o) => (
            <Badge key={o.value} variant="default" className="gap-1 pr-1">
              {o.label}
              <span
                role="button"
                tabIndex={0}
                aria-label={`Remove ${o.label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(o.value);
                }}
                onKeyDown={(e) => e.key === "Enter" && toggle(o.value)}
                className="rounded-sm hover:text-foreground"
              >
                <X className="size-3" />
              </span>
            </Badge>
          ))}
          <ChevronsUpDown className="ml-auto size-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] min-w-56 p-0">
        <Command>
          <CommandInput placeholder="Search…" />
          <CommandList>
            <CommandEmpty>No results.</CommandEmpty>
            <CommandGroup>
              {options.map((o) => {
                const on = value.includes(o.value);
                return (
                  <CommandItem key={o.value} value={`${o.label} ${o.value}`} onSelect={() => toggle(o.value)}>
                    <span className={cn("grid size-4 place-items-center rounded-[4px] border border-input", on && "border-primary bg-primary")}>
                      {on && <Check className="size-3 !text-primary-foreground" strokeWidth={3} />}
                    </span>
                    {o.label}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
