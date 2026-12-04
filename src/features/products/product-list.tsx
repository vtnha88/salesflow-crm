import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Archive, Copy, Eye, LayoutGrid, List, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { DataTable } from "@/shared/components/tables/data-table";
import { actionsColumn, facetFilter, selectColumn, SortableHeader } from "@/shared/components/tables/columns";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/primitives";
import { StatusBadge } from "@/shared/components/crm/badges";
import { useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { FadeIn } from "@/shared/components/motion";
import { BILLING_CYCLE, PRODUCT_STATUS, toOptions } from "@/shared/constants/status";
import { useCollection } from "@/shared/hooks/use-data";
import { productService } from '@/shared/services';
import type { Product } from "@/shared/types";
import { formatCurrency, formatNumber } from "@/shared/utils/format";

export function ProductThumb({ product, size = "md" }: { product: Pick<Product, "name" | "hue">; size?: "md" | "lg" }) {
  return (
    <span
      className={size === "lg" ? "grid size-16 shrink-0 place-items-center rounded-xl" : "grid size-9 shrink-0 place-items-center rounded-lg"}
      style={{ background: `linear-gradient(135deg, oklch(0.94 0.04 ${product.hue}), oklch(0.88 0.08 ${product.hue}))`, color: `oklch(0.45 0.14 ${product.hue})` }}
    >
      <Package className={size === "lg" ? "size-7" : "size-4"} />
    </span>
  );
}

export function ProductListPage() {
  const products = useCollection("products");
  const navigate = useNavigate();
  const [view, setView] = useState<"table" | "cards">("table");
  const remove = useDeleteRecords({ entity: "Product", remove: (ids) => productService.remove(ids) });
  const categories = Array.from(new Set(products.map((p) => p.category))).map((c) => ({ value: c, label: c }));

  const duplicate = async (p: Product) => {
    const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = p;
    const copy = await productService.create({ ...rest, name: `${p.name} (copy)`, sku: `${p.sku}-C`, status: "draft", unitsSold: 0, revenue: 0 });
    toast.success("Product duplicated", { action: { label: "Open", onClick: () => navigate(`/products/${copy.id}`) } });
  };

  const columns = useMemo<ColumnDef<Product, any>[]>(
    () => [
      selectColumn<Product>(),
      {
        accessorKey: "name",
        meta: { label: "Product" },
        header: ({ column }) => <SortableHeader column={column} title="Product" />,
        cell: ({ row }) => (
          <Link to={`/products/${row.original.id}`} className="group flex items-center gap-3">
            <ProductThumb product={row.original} />
            <span>
              <span className="block font-medium group-hover:text-primary">{row.original.name}</span>
              <span className="block font-mono text-xs text-muted-foreground">{row.original.sku}</span>
            </span>
          </Link>
        ),
      },
      { accessorKey: "category", meta: { label: "Category" }, filterFn: facetFilter, header: ({ column }) => <SortableHeader column={column} title="Category" /> },
      {
        accessorKey: "price",
        meta: { label: "Price" },
        header: ({ column }) => <SortableHeader column={column} title="Price" />,
        cell: ({ row }) => (
          <span className="tabular">
            <span className="font-semibold">{formatCurrency(row.original.price)}</span>
            <span className="text-xs text-muted-foreground"> / {BILLING_CYCLE[row.original.billing].toLowerCase()}</span>
          </span>
        ),
      },
      {
        id: "margin",
        accessorFn: (r) => Math.round(((r.price - r.cost) / r.price) * 100),
        meta: { label: "Margin" },
        header: ({ column }) => <SortableHeader column={column} title="Margin" />,
        cell: ({ getValue }) => <span className="tabular text-success">{getValue()}%</span>,
      },
      { accessorKey: "unitsSold", meta: { label: "Units sold" }, header: ({ column }) => <SortableHeader column={column} title="Sold" />, cell: ({ getValue }) => <span className="tabular">{formatNumber(getValue())}</span> },
      { accessorKey: "revenue", meta: { label: "Revenue" }, header: ({ column }) => <SortableHeader column={column} title="Revenue" />, cell: ({ getValue }) => <span className="font-medium tabular">{formatCurrency(getValue(), { compact: true })}</span> },
      { accessorKey: "status", meta: { label: "Status" }, filterFn: facetFilter, header: ({ column }) => <SortableHeader column={column} title="Status" />, cell: ({ getValue }) => <StatusBadge kind="product" value={getValue()} /> },
      actionsColumn<Product>([
        { label: "View", icon: <Eye />, onSelect: (r) => navigate(`/products/${r.id}`) },
        { label: "Edit", icon: <Pencil />, onSelect: (r) => navigate(`/products/${r.id}/edit`) },
        { label: "Duplicate", icon: <Copy />, onSelect: duplicate },
        { label: "Archive", icon: <Archive />, onSelect: (r) => productService.update(r.id, { status: "archived" }).then(() => toast.success("Product archived")) },
        { label: "Delete", icon: <Trash2 />, destructive: true, separatorBefore: true, onSelect: (r) => remove([r.id], r.name) },
      ]),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [navigate, remove]
  );

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Products"
          description={`${products.filter((p) => p.status === "active").length} active products in your catalog.`}
          breadcrumbs={[{ label: "Products" }]}
          actions={
            <>
              <Tabs value={view} onValueChange={(v) => setView(v as "table" | "cards")}>
                <TabsList>
                  <TabsTrigger value="table"><List /> Table</TabsTrigger>
                  <TabsTrigger value="cards"><LayoutGrid /> Cards</TabsTrigger>
                </TabsList>
              </Tabs>
              <Button size="sm" asChild><Link to="/products/new"><Plus /> New product</Link></Button>
            </>
          }
        />
      </FadeIn>
      {view === "table" ? (
        <FadeIn delay={0.2} duration={0.5}>
          <DataTable
            data={products}
            columns={columns}
            searchPlaceholder="Search products or SKU…"
            exportFileName="products"
            initialSorting={[{ id: "revenue", desc: true }]}
            onRowClick={(r) => navigate(`/products/${r.id}`)}
            filters={[
              { columnId: "category", title: "Category", options: categories },
              { columnId: "status", title: "Status", options: toOptions(PRODUCT_STATUS) },
            ]}
            bulkActions={(rows, clear) => (
              <>
                <Button size="xs" variant="outline" onClick={() => Promise.all(rows.map((r) => productService.update(r.id, { status: "archived" }))).then(() => { toast.success("Archived"); clear(); })}>
                  <Archive /> Archive
                </Button>
                <Button size="xs" variant="outline" className="text-danger" onClick={() => remove(rows.map((r) => r.id)).then((ok) => ok && clear())}><Trash2 /> Delete</Button>
              </>
            )}
          />
        </FadeIn>
      ) : (
        <FadeIn delay={0.2} duration={0.5}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {products.map((p) => (
              <Link key={p.id} to={`/products/${p.id}`}>
                <Card className="h-full p-5 transition hover:border-ring/40 hover:shadow-pop">
                  <div className="flex items-start justify-between">
                    <ProductThumb product={p} size="lg" />
                    <StatusBadge kind="product" value={p.status} />
                  </div>
                  <p className="mt-4 font-semibold">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.category} · {p.sku}</p>
                  <p className="mt-3 line-clamp-2 text-[13px] text-muted-foreground">{p.description}</p>
                  <div className="mt-4 flex items-end justify-between border-t pt-3">
                    <span className="text-lg font-semibold tabular">{formatCurrency(p.price)}<span className="text-xs font-normal text-muted-foreground"> / {BILLING_CYCLE[p.billing].toLowerCase()}</span></span>
                    <span className="text-xs text-muted-foreground tabular">{formatNumber(p.unitsSold)} sold</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </FadeIn>
      )}
    </>
  );
}
