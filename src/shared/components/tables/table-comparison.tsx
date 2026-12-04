import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { flexRender, getCoreRowModel, getSortedRowModel, getFilteredRowModel, useReactTable } from "@tanstack/react-table";
import type { SortingState } from "@tanstack/react-table";
import { Card } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { Input } from "@/shared/components/ui/input";
import { ChevronDown } from "lucide-react";

interface TableData {
  id: string;
  name: string;
  status: "active" | "inactive" | "pending";
  value: number;
  date: string;
}

interface ExpandableTableData extends TableData {
  subRows?: ExpandableTableData[];
}

const sampleData: TableData[] = [
  { id: "1", name: "Lumen Analytics", status: "active", value: 84000, date: "2024-01-15" },
  { id: "2", name: "TechFlow Inc", status: "active", value: 125000, date: "2024-01-14" },
  { id: "3", name: "Green Futures", status: "pending", value: 45000, date: "2024-01-13" },
  { id: "4", name: "Global Solutions", status: "inactive", value: 32000, date: "2024-01-12" },
  { id: "5", name: "NextGen Systems", status: "active", value: 156000, date: "2024-01-11" },
];

const expandableData: ExpandableTableData[] = [
  {
    id: "1",
    name: "Lumen Analytics",
    status: "active",
    value: 84000,
    date: "2024-01-15",
    subRows: [
      { id: "1-1", name: "Project A", status: "active", value: 25000, date: "2024-01-14" },
      { id: "1-2", name: "Project B", status: "pending", value: 30000, date: "2024-01-13" },
      { id: "1-3", name: "Project C", status: "active", value: 29000, date: "2024-01-12" },
    ],
  },
  {
    id: "2",
    name: "TechFlow Inc",
    status: "active",
    value: 125000,
    date: "2024-01-14",
    subRows: [
      { id: "2-1", name: "Service 1", status: "active", value: 50000, date: "2024-01-14" },
      { id: "2-2", name: "Service 2", status: "active", value: 75000, date: "2024-01-13" },
    ],
  },
];

// ========== REACT TABLE EXAMPLES ==========

export function ReactTableNoFiltersNoSorting() {
  const columns = useMemo<ColumnDef<TableData>[]>(
    () => [
      { accessorKey: "name", header: "Company", cell: (info) => <span className="font-medium">{info.getValue() as string}</span> },
      {
        accessorKey: "status",
        header: "Status",
        cell: (info) => {
          const status = info.getValue() as TableData["status"];
          const variantMap = { active: "success" as const, inactive: "neutral" as const, pending: "warning" as const };
          return <Badge variant={variantMap[status]} dot>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
        },
      },
      { accessorKey: "value", header: "Value", cell: (info) => `$${((info.getValue() as number) / 1000).toFixed(0)}K` },
      { accessorKey: "date", header: "Date", cell: (info) => new Date(info.getValue() as string).toLocaleDateString() },
    ],
    []
  );

  const table = useReactTable({ data: sampleData, columns, getCoreRowModel: getCoreRowModel() });

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-muted/40">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id} className="px-4 py-2 text-left font-medium text-foreground">{flexRender(header.column.columnDef.header, header.getContext())}</th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="border-b border-border hover:bg-muted/30">
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-4 py-3">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ReactTableWithFiltersAndSorting() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filtering, setFiltering] = useState("");

  const columns = useMemo<ColumnDef<TableData>[]>(
    () => [
      { accessorKey: "name", header: "Company" },
      {
        accessorKey: "status",
        header: "Status",
        cell: (info) => {
          const status = info.getValue() as TableData["status"];
          const variantMap = { active: "success" as const, inactive: "neutral" as const, pending: "warning" as const };
          return <Badge variant={variantMap[status]} dot>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
        },
      },
      { accessorKey: "value", header: "Value", cell: (info) => `$${((info.getValue() as number) / 1000).toFixed(0)}K` },
      { accessorKey: "date", header: "Date" },
    ],
    []
  );

  const table = useReactTable({
    data: sampleData,
    columns,
    state: { sorting, globalFilter: filtering },
    onSortingChange: setSorting,
    onGlobalFilterChange: setFiltering,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="space-y-3">
      <Input placeholder="🔍 Filter companies..." value={filtering} onChange={(e) => setFiltering(e.target.value)} className="max-w-xs" />
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/40">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="cursor-pointer px-4 py-2 text-left font-medium text-foreground hover:bg-muted/60"
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    <div className="flex items-center gap-2">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() && <span className="text-xs">↑↓</span>}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-b border-border hover:bg-muted/30">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-4 py-3">{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">Showing {table.getRowModel().rows.length} of {table.getFilteredRowModel().rows.length} results</p>
    </div>
  );
}

export function ReactTableNested() {
  const renderTable = (data: ExpandableTableData[], level = 0) => (
    <>
      {data.map((row) => (
        <tbody key={row.id}>
          <tr className={`border-b border-border hover:bg-muted/30 ${level > 0 ? "bg-muted/10" : ""}`} style={{ paddingLeft: `${level * 20}px` }}>
            <td className="px-4 py-3" style={{ paddingLeft: `${level * 20 + 16}px` }}>
              <span className="font-medium">{row.name}</span>
            </td>
            <td className="px-4 py-3">
              <Badge variant={row.status === "active" ? "success" : row.status === "pending" ? "warning" : "neutral"} dot>
                {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
              </Badge>
            </td>
            <td className="px-4 py-3">${(row.value / 1000).toFixed(0)}K</td>
            <td className="px-4 py-3">{new Date(row.date).toLocaleDateString()}</td>
          </tr>
          {row.subRows && renderTable(row.subRows, level + 1)}
        </tbody>
      ))}
    </>
  );

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-muted/40">
          <tr>
            <th className="px-4 py-2 text-left font-medium">Name</th>
            <th className="px-4 py-2 text-left font-medium">Status</th>
            <th className="px-4 py-2 text-left font-medium">Value</th>
            <th className="px-4 py-2 text-left font-medium">Date</th>
          </tr>
        </thead>
        {renderTable(expandableData)}
      </table>
    </div>
  );
}

export function ReactTableExpandable() {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  return (
    <div className="space-y-2 overflow-x-auto rounded-lg border border-border">
      {expandableData.map((row) => (
        <div key={row.id}>
          <div
            onClick={() => toggleRow(row.id)}
            className="flex cursor-pointer items-center gap-3 border-b border-border bg-muted/20 px-4 py-3 hover:bg-muted/40"
          >
            <ChevronDown className={`size-4 transition-transform ${expandedRows.has(row.id) ? "rotate-180" : ""}`} />
            <div className="flex-1">
              <p className="font-medium">{row.name}</p>
              <p className="text-xs text-muted-foreground">${(row.value / 1000).toFixed(0)}K</p>
            </div>
            <Badge variant={row.status === "active" ? "success" : row.status === "pending" ? "warning" : "neutral"} dot>
              {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
            </Badge>
          </div>

          {expandedRows.has(row.id) && row.subRows && (
            <div className="bg-muted/5 p-4">
              <div className="space-y-2">
                {row.subRows.map((subRow) => (
                  <div key={subRow.id} className="flex items-center justify-between rounded bg-background p-2 text-sm">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{subRow.name}</p>
                      <p className="text-xs text-muted-foreground">{new Date(subRow.date).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>${(subRow.value / 1000).toFixed(0)}K</span>
                      <Badge variant={subRow.status === "active" ? "success" : subRow.status === "pending" ? "warning" : "neutral"} dot className="text-xs">
                        {subRow.status.charAt(0).toUpperCase() + subRow.status.slice(1)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function ReactTableExample() {
  const columns = useMemo<ColumnDef<TableData>[]>(
    () => [
      { accessorKey: "name", header: "Company" },
      {
        accessorKey: "status",
        header: "Status",
        cell: (info) => {
          const status = info.getValue() as string;
          return <Badge variant={status === "active" ? "success" : status === "pending" ? "warning" : "neutral"} dot>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
        },
      },
      { accessorKey: "value", header: "Value", cell: (info) => `$${((info.getValue() as number) / 1000).toFixed(0)}K` },
      { accessorKey: "date", header: "Date", cell: (info) => new Date(info.getValue() as string).toLocaleDateString() },
    ],
    []
  );

  const table = useReactTable({ data: sampleData, columns, getCoreRowModel: getCoreRowModel() });

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-muted/40">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th key={header.id} className="px-4 py-2 text-left font-medium">
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id} className="border-b border-border hover:bg-muted/30">
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-4 py-3">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ========== MUI TABLE EXAMPLES ==========

export function MUITableNoFiltersNoSorting() {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-muted/40">
          <tr>
            <th className="px-4 py-2 text-left font-medium">Company</th>
            <th className="px-4 py-2 text-left font-medium">Status</th>
            <th className="px-4 py-2 text-left font-medium">Value</th>
            <th className="px-4 py-2 text-left font-medium">Date</th>
          </tr>
        </thead>
        <tbody>
          {sampleData.map((row) => (
            <tr key={row.id} className="border-b border-border hover:bg-muted/30">
              <td className="px-4 py-3 font-medium">{row.name}</td>
              <td className="px-4 py-3"><Badge variant={row.status === "active" ? "success" : row.status === "pending" ? "warning" : "neutral"} dot>{row.status.charAt(0).toUpperCase() + row.status.slice(1)}</Badge></td>
              <td className="px-4 py-3">${(row.value / 1000).toFixed(0)}K</td>
              <td className="px-4 py-3">{new Date(row.date).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MUITableWithFiltersAndSorting() {
  const [filtering, setFiltering] = useState("");
  const [sortBy, setSortBy] = useState<keyof TableData | null>(null);

  const filteredData = sampleData.filter((row) => row.name.toLowerCase().includes(filtering.toLowerCase()));
  const sortedData = sortBy
    ? [...filteredData].sort((a, b) => {
        const aVal = a[sortBy];
        const bVal = b[sortBy];
        if (typeof aVal === "string") return aVal.localeCompare(bVal as string);
        return (aVal as number) - (bVal as number);
      })
    : filteredData;

  return (
    <div className="space-y-3">
      <Input placeholder="🔍 Filter companies..." value={filtering} onChange={(e) => setFiltering(e.target.value)} className="max-w-xs" />
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/40">
            <tr>
              {["Company", "Status", "Value", "Date"].map((header) => (
                <th
                  key={header}
                  onClick={() => setSortBy(sortBy === header.toLowerCase() ? null : (header.toLowerCase() as keyof TableData))}
                  className="cursor-pointer px-4 py-2 text-left font-medium hover:bg-muted/60"
                >
                  {header} {sortBy === header.toLowerCase() ? "↓" : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row) => (
              <tr key={row.id} className="border-b border-border hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{row.name}</td>
                <td className="px-4 py-3"><Badge variant={row.status === "active" ? "success" : row.status === "pending" ? "warning" : "neutral"} dot>{row.status.charAt(0).toUpperCase() + row.status.slice(1)}</Badge></td>
                <td className="px-4 py-3">${(row.value / 1000).toFixed(0)}K</td>
                <td className="px-4 py-3">{new Date(row.date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">Showing {sortedData.length} of {sampleData.length} results</p>
    </div>
  );
}

export function MUITableNested() {
  const renderTable = (data: ExpandableTableData[], level = 0) => (
    <>
      {data.map((row) => (
        <tbody key={row.id}>
          <tr className={`border-b border-border hover:bg-muted/30 ${level > 0 ? "bg-muted/10" : ""}`}>
            <td className="px-4 py-3" style={{ paddingLeft: `${level * 20 + 16}px` }}><span className="font-medium">{row.name}</span></td>
            <td className="px-4 py-3"><Badge variant={row.status === "active" ? "success" : row.status === "pending" ? "warning" : "neutral"} dot>{row.status.charAt(0).toUpperCase() + row.status.slice(1)}</Badge></td>
            <td className="px-4 py-3">${(row.value / 1000).toFixed(0)}K</td>
            <td className="px-4 py-3">{new Date(row.date).toLocaleDateString()}</td>
          </tr>
          {row.subRows && renderTable(row.subRows, level + 1)}
        </tbody>
      ))}
    </>
  );

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm"><thead className="border-b border-border bg-muted/40"><tr><th className="px-4 py-2 text-left font-medium">Name</th><th className="px-4 py-2 text-left font-medium">Status</th><th className="px-4 py-2 text-left font-medium">Value</th><th className="px-4 py-2 text-left font-medium">Date</th></tr></thead>{renderTable(expandableData)}</table>
    </div>
  );
}

export function MUITableExpandable() {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const toggleRow = (id: string) => { const newExpanded = new Set(expandedRows); if (newExpanded.has(id)) newExpanded.delete(id); else newExpanded.add(id); setExpandedRows(newExpanded); };

  return (
    <div className="space-y-2 rounded-lg border border-border p-4">
      {expandableData.map((row) => (
        <div key={row.id} className="border border-border rounded">
          <div onClick={() => toggleRow(row.id)} className="flex cursor-pointer items-center gap-3 bg-muted/20 px-4 py-3 hover:bg-muted/40">
            <ChevronDown className={`size-4 transition-transform ${expandedRows.has(row.id) ? "rotate-180" : ""}`} />
            <div className="flex-1"><p className="font-medium">{row.name}</p><p className="text-xs text-muted-foreground">${(row.value / 1000).toFixed(0)}K</p></div>
            <Badge variant={row.status === "active" ? "success" : row.status === "pending" ? "warning" : "neutral"} dot>{row.status.charAt(0).toUpperCase() + row.status.slice(1)}</Badge>
          </div>
          {expandedRows.has(row.id) && row.subRows && (
            <div className="bg-muted/5 p-4"><div className="space-y-2">{row.subRows.map((subRow) => (
              <div key={subRow.id} className="flex items-center justify-between rounded bg-background p-2 text-sm">
                <div className="flex-1"><p className="font-medium text-sm">{subRow.name}</p><p className="text-xs text-muted-foreground">{new Date(subRow.date).toLocaleDateString()}</p></div>
                <div className="flex items-center gap-2"><span>${(subRow.value / 1000).toFixed(0)}K</span><Badge variant={subRow.status === "active" ? "success" : subRow.status === "pending" ? "warning" : "neutral"} dot className="text-xs">{subRow.status.charAt(0).toUpperCase() + subRow.status.slice(1)}</Badge></div>
              </div>
            ))}</div></div>
          )}
        </div>
      ))}
    </div>
  );
}

// ========== ANT DESIGN TABLE EXAMPLES ==========

export function AntTableNoFiltersNoSorting() {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-muted/40">
          <tr>
            <th className="px-4 py-2 text-left font-medium">Company</th>
            <th className="px-4 py-2 text-left font-medium">Status</th>
            <th className="px-4 py-2 text-left font-medium">Value</th>
            <th className="px-4 py-2 text-left font-medium">Date</th>
          </tr>
        </thead>
        <tbody>
          {sampleData.map((row) => (
            <tr key={row.id} className="border-b border-border hover:bg-muted/30">
              <td className="px-4 py-3 font-medium">{row.name}</td>
              <td className="px-4 py-3"><Badge variant={row.status === "active" ? "success" : row.status === "pending" ? "warning" : "neutral"} dot>{row.status.charAt(0).toUpperCase() + row.status.slice(1)}</Badge></td>
              <td className="px-4 py-3">${(row.value / 1000).toFixed(0)}K</td>
              <td className="px-4 py-3">{new Date(row.date).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AntTableWithFiltersAndSorting() {
  const [filtering, setFiltering] = useState("");
  const [sortBy, setSortBy] = useState<keyof TableData | null>(null);

  const filteredData = sampleData.filter((row) => row.name.toLowerCase().includes(filtering.toLowerCase()));
  const sortedData = sortBy
    ? [...filteredData].sort((a, b) => {
        const aVal = a[sortBy];
        const bVal = b[sortBy];
        if (typeof aVal === "string") return aVal.localeCompare(bVal as string);
        return (aVal as number) - (bVal as number);
      })
    : filteredData;

  return (
    <div className="space-y-3">
      <Input placeholder="🔍 Filter companies..." value={filtering} onChange={(e) => setFiltering(e.target.value)} className="max-w-xs" />
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/40">
            <tr>
              {["Company", "Status", "Value", "Date"].map((header) => (
                <th
                  key={header}
                  onClick={() => setSortBy(sortBy === header.toLowerCase() ? null : (header.toLowerCase() as keyof TableData))}
                  className="cursor-pointer px-4 py-2 text-left font-medium hover:bg-muted/60"
                >
                  {header} {sortBy === header.toLowerCase() ? "↓" : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row) => (
              <tr key={row.id} className="border-b border-border hover:bg-muted/30">
                <td className="px-4 py-3 font-medium">{row.name}</td>
                <td className="px-4 py-3"><Badge variant={row.status === "active" ? "success" : row.status === "pending" ? "warning" : "neutral"} dot>{row.status.charAt(0).toUpperCase() + row.status.slice(1)}</Badge></td>
                <td className="px-4 py-3">${(row.value / 1000).toFixed(0)}K</td>
                <td className="px-4 py-3">{new Date(row.date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">Showing {sortedData.length} of {sampleData.length} results</p>
    </div>
  );
}

export function AntTableNested() {
  const renderTable = (data: ExpandableTableData[], level = 0) => (
    <>
      {data.map((row) => (
        <tbody key={row.id}>
          <tr className={`border-b border-border hover:bg-muted/30 ${level > 0 ? "bg-muted/10" : ""}`}>
            <td className="px-4 py-3" style={{ paddingLeft: `${level * 20 + 16}px` }}><span className="font-medium">{row.name}</span></td>
            <td className="px-4 py-3"><Badge variant={row.status === "active" ? "success" : row.status === "pending" ? "warning" : "neutral"} dot>{row.status.charAt(0).toUpperCase() + row.status.slice(1)}</Badge></td>
            <td className="px-4 py-3">${(row.value / 1000).toFixed(0)}K</td>
            <td className="px-4 py-3">{new Date(row.date).toLocaleDateString()}</td>
          </tr>
          {row.subRows && renderTable(row.subRows, level + 1)}
        </tbody>
      ))}
    </>
  );

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm"><thead className="border-b border-border bg-muted/40"><tr><th className="px-4 py-2 text-left font-medium">Name</th><th className="px-4 py-2 text-left font-medium">Status</th><th className="px-4 py-2 text-left font-medium">Value</th><th className="px-4 py-2 text-left font-medium">Date</th></tr></thead>{renderTable(expandableData)}</table>
    </div>
  );
}

export function AntTableExpandable() {
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const toggleRow = (id: string) => { const newExpanded = new Set(expandedRows); if (newExpanded.has(id)) newExpanded.delete(id); else newExpanded.add(id); setExpandedRows(newExpanded); };

  return (
    <div className="space-y-2 rounded-lg border border-border p-4">
      {expandableData.map((row) => (
        <div key={row.id} className="border border-border rounded">
          <div onClick={() => toggleRow(row.id)} className="flex cursor-pointer items-center gap-3 bg-muted/20 px-4 py-3 hover:bg-muted/40">
            <ChevronDown className={`size-4 transition-transform ${expandedRows.has(row.id) ? "rotate-180" : ""}`} />
            <div className="flex-1"><p className="font-medium">{row.name}</p><p className="text-xs text-muted-foreground">${(row.value / 1000).toFixed(0)}K</p></div>
            <Badge variant={row.status === "active" ? "success" : row.status === "pending" ? "warning" : "neutral"} dot>{row.status.charAt(0).toUpperCase() + row.status.slice(1)}</Badge>
          </div>
          {expandedRows.has(row.id) && row.subRows && (
            <div className="bg-muted/5 p-4"><div className="space-y-2">{row.subRows.map((subRow) => (
              <div key={subRow.id} className="flex items-center justify-between rounded bg-background p-2 text-sm">
                <div className="flex-1"><p className="font-medium text-sm">{subRow.name}</p><p className="text-xs text-muted-foreground">{new Date(subRow.date).toLocaleDateString()}</p></div>
                <div className="flex items-center gap-2"><span>${(subRow.value / 1000).toFixed(0)}K</span><Badge variant={subRow.status === "active" ? "success" : subRow.status === "pending" ? "warning" : "neutral"} dot className="text-xs">{subRow.status.charAt(0).toUpperCase() + subRow.status.slice(1)}</Badge></div>
              </div>
            ))}</div></div>
          )}
        </div>
      ))}
    </div>
  );
}

export function TableComparisonSection() {
  const featureMatrix = [
    {
      feature: "Sorting",
      reactTable: "✓ Built-in",
      mui: "✓ Built-in",
      ant: "✓ Built-in",
    },
    {
      feature: "Filtering",
      reactTable: "✓ Built-in",
      mui: "✓ Built-in",
      ant: "✓ Built-in",
    },
    {
      feature: "Pagination",
      reactTable: "✓ Plugin",
      mui: "✓ Built-in",
      ant: "✓ Built-in",
    },
    {
      feature: "Selection",
      reactTable: "✓ Plugin",
      mui: "✓ Built-in",
      ant: "✓ Built-in",
    },
    {
      feature: "Expandable rows",
      reactTable: "✓ Plugin",
      mui: "✓ Built-in",
      ant: "✓ Built-in",
    },
    {
      feature: "Column resizing",
      reactTable: "✓ Plugin",
      mui: "✓ Built-in",
      ant: "✓ Built-in",
    },
    {
      feature: "Bundle size",
      reactTable: "~15KB",
      mui: "~500KB",
      ant: "~400KB",
    },
    {
      feature: "Customization",
      reactTable: "⭐⭐⭐⭐⭐",
      mui: "⭐⭐⭐",
      ant: "⭐⭐⭐",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* React Table */}
        <Card className="p-4">
          <h3 className="mb-2 font-semibold">React Table</h3>
          <div className="space-y-1 text-sm text-muted-foreground">
            <p>✓ Headless utility</p>
            <p>✓ Minimal bundle</p>
            <p>✓ Maximum control</p>
            <p className="pt-2">
              <Badge variant="success" dot>
                Recommended
              </Badge>
            </p>
          </div>
        </Card>

        {/* MUI Table */}
        <Card className="p-4">
          <h3 className="mb-2 font-semibold">MUI Table</h3>
          <div className="space-y-1 text-sm text-muted-foreground">
            <p>✓ Full-featured component</p>
            <p>✓ Material Design</p>
            <p>✓ Larger bundle</p>
            <p className="pt-2">
              <Badge variant="info" dot>
                Enterprise
              </Badge>
            </p>
          </div>
        </Card>

        {/* Ant Table */}
        <Card className="p-4">
          <h3 className="mb-2 font-semibold">Ant Design Table</h3>
          <div className="space-y-1 text-sm text-muted-foreground">
            <p>✓ Full-featured component</p>
            <p>✓ Ant Design system</p>
            <p>✓ Popular in Asia</p>
            <p className="pt-2">
              <Badge variant="warning" dot>
                Alternative
              </Badge>
            </p>
          </div>
        </Card>
      </div>

      {/* Feature Comparison Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-muted/40">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-foreground">Feature</th>
                <th className="px-4 py-2 text-left font-medium text-foreground">React Table</th>
                <th className="px-4 py-2 text-left font-medium text-foreground">MUI</th>
                <th className="px-4 py-2 text-left font-medium text-foreground">Ant Design</th>
              </tr>
            </thead>
            <tbody>
              {featureMatrix.map((row, idx) => (
                <tr key={idx} className="border-b border-border hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{row.feature}</td>
                  <td className="px-4 py-3">{row.reactTable}</td>
                  <td className="px-4 py-3">{row.mui}</td>
                  <td className="px-4 py-3">{row.ant}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
