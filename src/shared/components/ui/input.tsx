import * as React from "react";
import { cn } from "@/shared/utils/cn";

export const inputBase =
  "flex w-full min-w-0 rounded-md border border-input bg-surface text-sm shadow-xs transition-[color,box-shadow,border-color] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger aria-invalid:ring-danger/20";

export interface InputProps extends React.ComponentProps<"input"> {
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

export function Input({ className, type, leftIcon, rightSlot, ...props }: InputProps) {
  if (!leftIcon && !rightSlot) {
    return <input type={type} className={cn(inputBase, "h-9 px-3 py-1", className)} {...props} />;
  }
  return (
    <div className="relative w-full">
      {leftIcon && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">
          {leftIcon}
        </span>
      )}
      <input
        type={type}
        className={cn(inputBase, "h-9 py-1", leftIcon ? "pl-9" : "pl-3", rightSlot ? "pr-10" : "pr-3", className)}
        {...props}
      />
      {rightSlot && <span className="absolute right-2 top-1/2 -translate-y-1/2">{rightSlot}</span>}
    </div>
  );
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(inputBase, "min-h-20 px-3 py-2 leading-relaxed", className)} {...props} />;
}
