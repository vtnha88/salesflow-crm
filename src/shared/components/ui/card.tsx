import * as React from "react";
import { cn } from "@/shared/utils/cn";

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("min-w-0 rounded-xl border bg-card text-card-foreground shadow-card", className)} {...props} />;
}

export function CardHeader({
  className,
  title,
  description,
  action,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-5", className)} {...props}>
      <div className="min-w-0 space-y-0.5">
        {title && <h3 className="text-section-title">{title}</h3>}
        {description && <p className="text-caption">{description}</p>}
        {children}
      </div>
      {action && <div className="no-scrollbar relative flex max-w-full shrink-0 items-center gap-2 overflow-x-auto">{action}</div>}
    </div>
  );
}

export function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("p-5", className)} {...props} />;
}

export function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex items-center gap-2 border-t px-5 py-3", className)} {...props} />;
}
