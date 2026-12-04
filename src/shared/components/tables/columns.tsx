/**
 * Reusable column helpers for DataTable.
 */
import * as React from "react";
import type { Column, ColumnDef, FilterFn } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown, EyeOff, MoreHorizontal } from "lucide-react";
import { Checkbox } from "@/shared/components/ui/primitives";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { cn } from "@/shared/utils/cn";

/** Filter function for faceted (multi-select) filters. */
export const facetFilter: FilterFn<any> = (row, id, value: string[]) => !value?.length || value.includes(String(row.getValue(id)));

/** Header with sort toggle and hide-column menu. */
export function SortableHeader<T>({ column, title, className }: { column: Column<T, unknown>; title: string; className?: string }) {
  if (!column.getCanSort()) return <span className={className}>{title}</span>;
  const sorted = column.getIsSorted();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={cn(
            "-ml-2 inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium transition hover:bg-accent hover:text-foreground data-[state=open]:bg-accent",
            sorted && "text-foreground",
            className
          )}
        >
          {title}
          {sorted === "desc" ? <ArrowDown className="size-3.5" /> : sorted === "asc" ? <ArrowUp className="size-3.5" /> : <ChevronsUpDown className="size-3.5 opacity-50" />}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-36">
        <DropdownMenuItem onSelect={() => column.toggleSorting(false)}><ArrowUp /> Ascending</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => column.toggleSorting(true)}><ArrowDown /> Descending</DropdownMenuItem>
        {column.getCanHide() && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => column.toggleVisibility(false)}><EyeOff /> Hide</DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Checkbox column for row selection. */
export function selectColumn<T>(): ColumnDef<T, unknown> {
  return {
    id: "select",
    size: 40,
    enableSorting: false,
    enableHiding: false,
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? "indeterminate" : false}
        onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} aria-label="Select row" />
    ),
  };
}

export interface RowAction<T> {
  label: string;
  icon?: React.ReactNode;
  onSelect: (row: T) => void;
  destructive?: boolean;
  separatorBefore?: boolean;
}

/** Trailing "…" menu with per-row actions. */
export function actionsColumn<T>(actions: RowAction<T>[]): ColumnDef<T, unknown> {
  return {
    id: "actions",
    size: 48,
    enableSorting: false,
    enableHiding: false,
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-xs" aria-label="Row actions">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {actions.map((a) => (
              <React.Fragment key={a.label}>
                {a.separatorBefore && <DropdownMenuSeparator />}
                <DropdownMenuItem destructive={a.destructive} onSelect={() => a.onSelect(row.original)}>
                  {a.icon}
                  {a.label}
                </DropdownMenuItem>
              </React.Fragment>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    ),
  };
}
