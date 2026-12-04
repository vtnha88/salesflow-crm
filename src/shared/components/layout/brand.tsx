import { Link } from "react-router-dom";
import { cn } from "@/shared/utils/cn";
import { APP_CONFIG } from "@/shared/constants/app";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-xs", className)}>
      <svg viewBox="0 0 32 32" className="size-5" fill="none" aria-hidden>
        <path
          d="M9 20.5c2.2 1.6 4.4 2.3 6.7 2.3 3.4 0 5.6-1.6 5.6-4.1 0-5-10.6-2.9-10.6-7.6 0-1.6 1.6-2.9 4.4-2.9 1.9 0 3.6.5 5.2 1.5"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function Brand({ collapsed, className }: { collapsed?: boolean; className?: string }) {
  return (
    <Link to="/dashboards/sales" className={cn("flex items-center gap-2.5", className)}>
      <BrandMark />
      {!collapsed && (
        <span className="text-[15px] font-semibold tracking-tight">
          {APP_CONFIG.name}
          <span className="ml-1 font-normal text-muted-foreground">{APP_CONFIG.tagline}</span>
        </span>
      )}
    </Link>
  );
}
