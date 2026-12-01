import * as React from "react";
import { MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/utils/cn";
import { downloadCsv, toCsv } from "@/utils/csv";

/** Card wrapper for charts with title, description, optional actions and CSV download. */
export function ChartCard({
  title,
  description,
  action,
  children,
  className,
  contentClassName,
  data,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  /** If provided, the menu offers "Download CSV". */
  data?: object[];
}) {
  return (
    <Card className={cn("flex flex-col", className)}>
      <CardHeader
        title={title}
        description={description}
        action={
          <>
            {action}
            {data && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon-xs" aria-label="Chart options">
                    <MoreHorizontal />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onSelect={() => {
                      const headers = Object.keys(data[0] ?? {});
                      downloadCsv(title.toLowerCase().replace(/\s+/g, "-"), toCsv(headers, data.map((r) => headers.map((h) => (r as Record<string, unknown>)[h]))));
                      toast.success("Chart data downloaded");
                    }}
                  >
                    Download CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </>
        }
      />
      <div className={cn("flex-1 p-5 pt-4", contentClassName)}>{children}</div>
    </Card>
  );
}
