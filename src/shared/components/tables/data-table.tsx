import * as React from "react";
import {
  flexRender, getCoreRowModel, getFacetedRowModel, getFacetedUniqueValues, getFilteredRowModel, getPaginationRowModel,
  getSortedRowModel, useReactTable, type ColumnDef, type ColumnFiltersState, type Row, type RowSelectionState,
  type SortingState, type Table as TanTable, type VisibilityState,
} from "@tanstack/react-table";
import { Download, Search, X } from "lucide-react";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";
import { Skeleton } from "@/shared/components/ui/primitives";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { cn } from "@/shared/utils/cn";
import { downloadCsv, toCsv } from "@/shared/utils/csv";
import { DataTablePagination } from "./data-table-pagination";
import { DataTableFacetFilter, type FacetOption } from "./data-table-facet-filter";
import { DataTableViewOptions } from "./data-table-view-options";
import { toast } from "sonner";

export interface FacetFilterConfig {
  columnId: string;
  title: string;
  options: FacetOption[];
}

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData, TValue> {
    /** Human label used in column visibility menu and CSV header. */
    label?: string;
    /** Value written to CSV export (defaults to the cell value). */
    exportValue?: (row: TData) => unknown;
    /** Extra classes for header and cells. */
    className?: string;
  }
}

export interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T, any>[];
  searchPlaceholder?: string;
  filters?: FacetFilterConfig[];
  toolbar?: React.ReactNode;
  bulkActions?: (rows: T[], clear: () => void) => React.ReactNode;
  onRowClick?: (row: T) => void;
  exportFileName?: string;
  initialSorting?: SortingState;
  initialVisibility?: VisibilityState;
  pageSize?: number;
  loading?: boolean;
  emptyState?: React.ReactNode;
  getRowId?: (row: T) => string;
  /** Hide search/filters toolbar (basic table). */
  hideToolbar?: boolean;
  /** Hide pagination (renders all rows). */
  hidePagination?: boolean;
  className?: string;
}

/**
 * Advanced data table built on TanStack Table:
 * global search, faceted filters, sorting, row selection + bulk actions,
 * column visibility, pagination and CSV export.
 */
export function DataTable<T>({
  data,
  columns,
  searchPlaceholder = "Search…",
  filters = [],
  toolbar,
  bulkActions,
  onRowClick,
  exportFileName,
  initialSorting = [],
  initialVisibility = {},
  pageSize = 10,
  loading,
  emptyState,
  getRowId,
  hideToolbar,
  hidePagination,
  className,
}: DataTableProps<T>) {
  const [sorting, setSorting] = React.useState<SortingState>(initialSorting);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>(initialVisibility);
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({});
  const [globalFilter, setGlobalFilter] = React.useState("");

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnFilters, columnVisibility, rowSelection, globalFilter },
    initialState: { pagination: { pageSize } },
    getRowId: getRowId ?? ((row: any, i) => row?.id ?? String(i)),
    enableRowSelection: true,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: "includesString",
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: hidePagination ? undefined : getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    autoResetPageIndex: true,
  });

  const selected = table.getSelectedRowModel().rows.map((r) => r.original);
  const isFiltered = columnFilters.length > 0 || globalFilter !== "";
  const clearSelection = () => table.resetRowSelection();

  const exportCsv = () => exportTableToCsv(table, exportFileName ?? "export", selected.length ? table.getSelectedRowModel().rows : undefined);

  return (
    <div className={cn("space-y-3", className)}>
      {!hideToolbar && (
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="w-full sm:w-64">
              <Input
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                placeholder={searchPlaceholder}
                leftIcon={<Search />}
                className="h-8"
                aria-label="Search table"
              />
            </div>
            {filters.map((f) => {
              const col = table.getColumn(f.columnId);
              return col ? <DataTableFacetFilter key={f.columnId} column={col} title={f.title} options={f.options} /> : null;
            })}
            {isFiltered && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  table.resetColumnFilters();
                  setGlobalFilter("");
                }}
              >
                Reset <X />
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {toolbar}
            {exportFileName && (
              <Button variant="outline" size="sm" onClick={exportCsv}>
                <Download /> Export
              </Button>
            )}
            <DataTableViewOptions table={table} />
          </div>
        </div>
      )}

      {bulkActions && selected.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/25 bg-primary-soft px-3 py-2 text-sm animate-in fade-in-0 slide-in-from-top-1">
          <span className="font-medium text-primary">{selected.length} selected</span>
          <span className="mx-1 h-4 w-px bg-primary/20" />
          {bulkActions(selected, clearSelection)}
          <Button variant="ghost" size="xs" className="ml-auto" onClick={clearSelection}>
            Clear selection
          </Button>
        </div>
      )}

      <div className="relative overflow-hidden rounded-xl border bg-card shadow-card">
        <div className="relative overflow-x-auto scrollbar-thin">
          <table className="w-full caption-bottom text-sm">
            <thead className="bg-surface-muted/70">
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b">
                  {hg.headers.map((h) => (
                    <th
                      key={h.id}
                      className={cn(
                        "h-10 whitespace-nowrap px-3 text-left align-middle text-xs font-medium text-muted-foreground first:pl-4 last:pr-4",
                        h.column.columnDef.meta?.className
                      )}
                      style={{ width: h.getSize() !== 150 ? h.getSize() : undefined }}
                    >
                      {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b last:border-0">
                    {table.getVisibleLeafColumns().map((c) => (
                      <td key={c.id} className="h-14 px-3 first:pl-4">
                        <Skeleton className="h-4 w-full max-w-32" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => <DataRow key={row.id} row={row} onRowClick={onRowClick} />)
              ) : (
                <tr>
                  <td colSpan={table.getVisibleLeafColumns().length}>
                    {emptyState ?? (
                      <EmptyState
                        compact
                        icon={Search}
                        title="No results"
                        description={isFiltered ? "Try adjusting your search or filters." : "There's nothing here yet."}
                        action={
                          isFiltered ? (
                            <Button variant="outline" size="sm" onClick={() => { table.resetColumnFilters(); setGlobalFilter(""); }}>
                              Clear filters
                            </Button>
                          ) : undefined
                        }
                      />
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {!hidePagination && <DataTablePagination table={table} />}
      </div>
    </div>
  );
}

function DataRow<T>({ row, onRowClick }: { row: Row<T>; onRowClick?: (r: T) => void }) {
  return (
    <tr
      data-state={row.getIsSelected() ? "selected" : undefined}
      onClick={(e) => {
        // Don't navigate when clicking interactive elements inside the row
        if (!onRowClick || (e.target as HTMLElement).closest("button, a, input, [role=checkbox], [role=menuitem]")) return;
        onRowClick(row.original);
      }}
      className={cn(
        "border-b transition-colors last:border-0 hover:bg-surface-muted/60 data-[state=selected]:bg-primary-soft/50",
        onRowClick && "cursor-pointer"
      )}
    >
      {row.getVisibleCells().map((cell) => (
        <td key={cell.id} className={cn("h-14 whitespace-nowrap px-3 align-middle first:pl-4 last:pr-4", cell.column.columnDef.meta?.className)}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </td>
      ))}
    </tr>
  );
}

export function exportTableToCsv<T>(table: TanTable<T>, filename: string, rows?: Row<T>[]) {
  const cols = table
    .getVisibleLeafColumns()
    .filter((c) => c.id !== "select" && c.id !== "actions" && (c.accessorFn || c.columnDef.meta?.exportValue));
  const source = rows ?? table.getFilteredRowModel().rows;
  const headers = cols.map((c) => c.columnDef.meta?.label ?? c.id);
  const body = source.map((r) => cols.map((c) => (c.columnDef.meta?.exportValue ? c.columnDef.meta.exportValue(r.original) : r.getValue(c.id))));
  downloadCsv(`${filename}-${new Date().toISOString().slice(0, 10)}`, toCsv(headers, body));
  toast.success(`Exported ${source.length} rows to CSV`);
}
