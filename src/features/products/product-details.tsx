import { Link, useParams } from "react-router-dom";
import { Check, Pencil, Trash2 } from "lucide-react";
import { format, subMonths } from "date-fns";
import { DetailCrumbs } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { StatusBadge } from "@/shared/components/crm/badges";
import { FadeIn } from "@/shared/components/motion";
import { CompanyLogo } from "@/shared/components/crm/entity-avatar";
import { DetailList } from "@/shared/components/crm/crm-widgets";
import { RecordNotFound, useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { ChartCard } from "@/shared/components/charts/chart-card";
import { BarChart } from "@/shared/components/charts/charts";
import { BILLING_CYCLE } from "@/shared/constants/status";
import { useCollection, useLookup, useRecord } from "@/shared/hooks/use-data";
import { productService } from '@/shared/services';
import { formatCurrency, formatDate, formatNumber } from "@/shared/utils/format";
import { ProductThumb } from "./product-list";

export function ProductDetailsPage() {
  const { id } = useParams();
  const product = useRecord("products", id);
  const deals = useCollection("deals");
  const companies = useLookup("companies");
  const remove = useDeleteRecords({ entity: "Product", remove: (ids) => productService.remove(ids), redirectTo: "/products" });
  if (!product) return <RecordNotFound entity="Product" backHref="/products" />;

  const margin = Math.round(((product.price - product.cost) / product.price) * 100);
  const relatedDeals = deals.filter((d) => d.productIds.includes(product.id));
  const sales = Array.from({ length: 12 }, (_, i) => ({
    month: format(subMonths(new Date(), 11 - i), "MMM"),
    units: Math.max(0, Math.round((product.unitsSold / 12) * (0.6 + ((i * 17 + product.hue) % 9) / 10))),
  }));

  return (
    <>
      <DetailCrumbs title={product.name} items={[{ label: "Products", href: "/products" }, { label: product.name }]} />
      <FadeIn delay={0.1} duration={0.5}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0 space-y-4">
          <Card className="p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <ProductThumb product={product} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-page-title">{product.name}</h1>
                  <StatusBadge kind="product" value={product.status} />
                </div>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">{product.sku} · {product.category}</p>
                <p className="mt-4 text-3xl font-semibold tabular">
                  {formatCurrency(product.price)} <span className="text-sm font-normal text-muted-foreground">/ {BILLING_CYCLE[product.billing].toLowerCase()}</span>
                </p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" asChild><Link to={`/products/${product.id}/edit`}><Pencil /> Edit</Link></Button>
                <Button variant="outline" size="icon-sm" className="text-danger" onClick={() => remove([product.id], product.name)} aria-label="Delete product"><Trash2 /></Button>
              </div>
            </div>
            <div className="mt-6 text-sm leading-relaxed text-muted-foreground" dangerouslySetInnerHTML={{ __html: product.description }} />
            {product.features.length > 0 && (
              <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {product.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm"><span className="grid size-5 place-items-center rounded-full bg-success-soft text-success"><Check className="size-3" /></span>{f}</li>
                ))}
              </ul>
            )}
          </Card>
          <ChartCard title="Units sold" description="Last 12 months" data={sales}>
            <BarChart data={sales} xKey="month" height={240} barSize={20} series={[{ key: "units", label: "Units" }]} />
          </ChartCard>
          <Card>
            <CardHeader title="Deals including this product" description={`${relatedDeals.length} deals`} />
            <ul className="divide-y px-5 pb-2 pt-2">
              {relatedDeals.slice(0, 8).map((d) => {
                const co = companies.get(d.companyId);
                return (
                  <li key={d.id}>
                    <Link to={`/deals/${d.id}`} className="group flex items-center gap-3 py-2.5">
                      {co && <CompanyLogo name={co.name} hue={co.hue} size="sm" />}
                      <span className="min-w-0 flex-1 truncate text-sm font-medium group-hover:text-primary">{d.title}</span>
                      <Badge variant={d.status === "won" ? "success" : d.status === "lost" ? "danger" : "info"}>{d.status}</Badge>
                      <span className="w-20 text-right text-sm font-semibold tabular">{formatCurrency(d.value, { compact: true })}</span>
                    </Link>
                  </li>
                );
              })}
              {!relatedDeals.length && <li className="py-6 text-center text-sm text-muted-foreground">Not attached to any deals yet.</li>}
            </ul>
          </Card>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-4"><p className="text-xs text-muted-foreground">Revenue</p><p className="text-metric mt-1">{formatCurrency(product.revenue, { compact: true })}</p></Card>
            <Card className="p-4"><p className="text-xs text-muted-foreground">Units sold</p><p className="text-metric mt-1">{formatNumber(product.unitsSold)}</p></Card>
            <Card className="p-4"><p className="text-xs text-muted-foreground">Margin</p><p className="text-metric mt-1 text-success">{margin}%</p></Card>
            <Card className="p-4"><p className="text-xs text-muted-foreground">Open deals</p><p className="text-metric mt-1">{relatedDeals.filter((d) => d.status === "open").length}</p></Card>
          </div>
          <Card>
            <CardHeader title="Details" />
            <div className="p-5 pt-4">
              <DetailList
                items={[
                  { label: "SKU", value: product.sku, copy: product.sku },
                  { label: "Category", value: product.category },
                  { label: "Billing", value: BILLING_CYCLE[product.billing] },
                  { label: "Unit cost", value: formatCurrency(product.cost) },
                  { label: "Created", value: formatDate(product.createdAt) },
                ]}
              />
            </div>
          </Card>
        </div>
        </div>
      </FadeIn>
    </>
  );
}
