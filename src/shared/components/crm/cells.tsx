/** Small presentational building blocks reused by tables and cards. */
import { Link } from "react-router-dom";
import type { Company, User } from "@/shared/types";
import { CompanyLogo, EntityAvatar, type AvatarSize } from "./entity-avatar";
import { cn } from "@/shared/utils/cn";

export function PersonCell({
  name,
  subtitle,
  hue,
  href,
  size = "md",
}: {
  name: string;
  subtitle?: string;
  hue?: number;
  href?: string;
  size?: AvatarSize;
}) {
  const content = (
    <span className="flex min-w-0 items-center gap-2.5">
      <EntityAvatar name={name} hue={hue} size={size} />
      <span className="min-w-0">
        <span className={cn("block truncate font-medium text-foreground", href && "group-hover:text-primary")}>{name}</span>
        {subtitle && <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>}
      </span>
    </span>
  );
  return href ? (
    <Link to={href} className="group inline-flex max-w-full">
      {content}
    </Link>
  ) : (
    content
  );
}

export function CompanyCell({ company, subtitle, link = true }: { company?: Company; subtitle?: string; link?: boolean }) {
  if (!company) return <span className="text-muted-foreground">—</span>;
  const inner = (
    <span className="flex min-w-0 items-center gap-2.5">
      <CompanyLogo name={company.name} hue={company.hue} size="sm" />
      <span className="min-w-0">
        <span className="block truncate font-medium group-hover:text-primary">{company.name}</span>
        {subtitle && <span className="block truncate text-xs text-muted-foreground">{subtitle}</span>}
      </span>
    </span>
  );
  return link ? (
    <Link to={`/companies/${company.id}`} className="group inline-flex max-w-full">
      {inner}
    </Link>
  ) : (
    inner
  );
}

export function OwnerCell({ user, compact }: { user?: User; compact?: boolean }) {
  if (!user) return <span className="text-muted-foreground">Unassigned</span>;
  return (
    <span className="flex items-center gap-2">
      <EntityAvatar name={user.name} hue={user.avatarHue} size="xs" />
      {!compact && <span className="truncate text-sm">{user.name}</span>}
    </span>
  );
}

export function TagList({ tags, max = 2 }: { tags: string[]; max?: number }) {
  if (!tags.length) return <span className="text-muted-foreground">—</span>;
  return (
    <span className="flex gap-1">
      {tags.slice(0, max).map((t) => (
        <span key={t} className="rounded-md border px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          {t}
        </span>
      ))}
      {tags.length > max && <span className="text-[11px] text-muted-foreground">+{tags.length - max}</span>}
    </span>
  );
}
