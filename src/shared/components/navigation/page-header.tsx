import * as React from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/shared/utils/cn";
import { useDocumentTitle } from "@/shared/hooks/use-misc";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("flex min-w-0 items-center gap-1 text-[13px] text-muted-foreground", className)}>
      <Link to="/dashboards/sales" className="rounded p-0.5 transition hover:text-foreground" aria-label="Home">
        <Home className="size-3.5" />
      </Link>
      {items.map((c, i) => (
        <React.Fragment key={`${c.label}-${i}`}>
          <ChevronRight className="size-3.5 shrink-0 opacity-50" />
          {c.href && i < items.length - 1 ? (
            <Link to={c.href} className="truncate transition hover:text-foreground">
              {c.label}
            </Link>
          ) : (
            <span className={cn("truncate", i === items.length - 1 && "text-foreground")}>{c.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

/** Standard page header: breadcrumbs, title, description and actions. */
export function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
  children,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  breadcrumbs?: Crumb[];
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  useDocumentTitle(typeof title === "string" ? title : "");
  return (
    <div className={cn("mb-6 space-y-3", className)}>
      {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h1 className="text-page-title truncate">{title}</h1>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

/** Segmented route switcher (e.g. List / Grid, Month / Week / Day). */
export function ViewSwitcher({ items }: { items: { label: string; href: string; icon?: React.ReactNode }[] }) {
  return (
    <div className="inline-flex h-9 items-center gap-0.5 rounded-lg bg-muted p-0.5">
      {items.map((i) => (
        <NavLink
          key={i.href}
          to={i.href}
          end
          className={({ isActive }) =>
            cn(
              "inline-flex h-full items-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted-foreground transition [&_svg]:size-4",
              isActive ? "bg-surface text-foreground shadow-xs" : "hover:text-foreground"
            )
          }
        >
          {i.icon}
          {i.label}
        </NavLink>
      ))}
    </div>
  );
}

/** Breadcrumb row for detail pages that render their own profile header. */
export function DetailCrumbs({ title, items }: { title: string; items: Crumb[] }) {
  useDocumentTitle(title);
  return <Breadcrumbs items={items} className="mb-4" />;
}
