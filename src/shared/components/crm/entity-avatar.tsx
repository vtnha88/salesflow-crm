import { cn } from "@/shared/utils/cn";
import { initials } from "@/shared/utils/format";
import { Avatar, AvatarFallback, Tooltip } from "@/shared/components/ui/primitives";

const sizes = {
  xs: "size-6 text-[10px]",
  sm: "size-7 text-[11px]",
  md: "size-8 text-xs",
  lg: "size-10 text-sm",
  xl: "size-14 text-lg",
  "2xl": "size-20 text-2xl",
};

export type AvatarSize = keyof typeof sizes;

/** Colored initials avatar. `hue` (0-360) keeps a stable color per record. */
export function EntityAvatar({
  name,
  hue = 260,
  size = "md",
  square,
  className,
  status,
}: {
  name: string;
  hue?: number;
  size?: AvatarSize;
  square?: boolean;
  className?: string;
  status?: "online" | "away" | "offline";
}) {
  return (
    <span className="relative inline-flex shrink-0">
      <Avatar className={cn(sizes[size], square && "rounded-lg", className)}>
        <AvatarFallback
          className="font-semibold"
          style={{
            background: `oklch(0.93 0.05 ${hue})`,
            color: `oklch(0.42 0.13 ${hue})`,
          }}
        >
          {initials(name)}
        </AvatarFallback>
      </Avatar>
      {status && (
        <span
          className={cn(
            "absolute bottom-0 right-0 size-2.5 rounded-full ring-2 ring-card",
            status === "online" ? "bg-success" : status === "away" ? "bg-warning" : "bg-muted-foreground"
          )}
        />
      )}
    </span>
  );
}

/** Company logo placeholder: rounded square with initials. */
export function CompanyLogo({ name, hue = 220, size = "md", className }: { name: string; hue?: number; size?: AvatarSize; className?: string }) {
  return (
    <span
      className={cn("inline-grid shrink-0 place-items-center rounded-lg font-semibold ring-1 ring-inset ring-black/5", sizes[size], className)}
      style={{ background: `linear-gradient(135deg, oklch(0.62 0.15 ${hue}), oklch(0.5 0.17 ${(hue + 40) % 360}))`, color: "white" }}
    >
      {initials(name)}
    </span>
  );
}

/** Overlapping avatar stack with "+N" overflow. */
export function AvatarGroup({
  people,
  max = 4,
  size = "sm",
}: {
  people: { name: string; hue?: number }[];
  max?: number;
  size?: AvatarSize;
}) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className="flex -space-x-2">
      {shown.map((p) => (
        <Tooltip key={p.name} content={p.name}>
          <span className="rounded-full ring-2 ring-card">
            <EntityAvatar name={p.name} hue={p.hue} size={size} />
          </span>
        </Tooltip>
      ))}
      {rest > 0 && (
        <span className={cn("grid place-items-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-card", sizes[size])}>
          +{rest}
        </span>
      )}
    </div>
  );
}
