import { Link } from "react-router-dom";
import { ArrowRight, Download, Repeat, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { ChartCard } from "@/shared/components/charts/chart-card";
import { AreaChart, BarList, DonutChart, StackedBarChart } from "@/shared/components/charts/charts";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Progress } from "@/shared/components/ui/primitives";
import { TrendBadge, StatCard } from "@/shared/components/crm/stat-card";
import { CompanyLogo } from "@/shared/components/crm/entity-avatar";
import { StatusBadge } from "@/shared/components/crm/badges";
import { FadeIn, StaggerContainer, StaggerItem } from "@/shared/components/motion";
import { analyticsService } from "@/shared/services/analytics";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { formatCurrency } from "@/shared/utils/format";
import { downloadCsv, toCsv } from "@/shared/utils/csv";

export function RevenueDashboardPage() {
  const monthly = analyticsService.monthlyRevenue();
  const customers = useCollection("customers");
  const companies = useLookup("companies");
  const current = monthly.at(-1)!;
  const prev = monthly.at(-2)!;
  const ytd = monthly.reduce((s, m) => s + m.revenue, 0);
  const arr = current.mrr * 12;
  const mrrGrowth = ((current.mrr - prev.mrr) / prev.mrr) * 100;
  const topCustomers = [...customers].sort((a, b) => b.mrr - a.mrr).slice(0, 6);
  const forecast = { committed: 612000, bestCase: 845000, target: 780000 };
  const regions = analyticsService.revenueByRegion();

  const exportAll = () => {
    downloadCsv("revenue-monthly", toCsv(Object.keys(monthly[0]!), monthly.map((m) => Object.values(m))));
    toast.success("Revenue data exported");
  };

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Revenue"
          description="Recurring revenue, growth drivers and forecast."
          breadcrumbs={[{ label: "Dashboards", href: "/dashboards/sales" }, { label: "Revenue" }]}
          actions={
            <Button variant="outline" size="sm" onClick={exportAll}>
              <Download /> Export
            </Button>
          }
        />
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        {/* Hero band */}
        <Card className="overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_2fr]">
            <div className="relative border-b p-6 lg:border-b-0 lg:border-r">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_0%_0%,var(--primary-soft),transparent)]" />
              <div className="relative">
                <p className="text-overline">Annual recurring revenue</p>
                <p className="text-display mt-2 tabular">{formatCurrency(arr, { compact: true })}</p>
                <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <TrendBadge value={mrrGrowth * 12 / 3} /> year-over-year
                </div>
                <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">MRR</p>
                    <p className="text-lg font-semibold tabular">{formatCurrency(current.mrr)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Revenue YTD</p>
                    <p className="text-lg font-semibold tabular">{formatCurrency(ytd, { compact: true })}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-5">
              <AreaChart
                data={monthly}
                xKey="month"
                height={230}
                valueFormatter={(v) => formatCurrency(v, { compact: true })}
                series={[{ key: "mrr", label: "MRR" }, { key: "churn", label: "Churned MRR", color: "var(--chart-5)" }]}
              />
            </div>
          </div>
        </Card>
      </FadeIn>

      <StaggerContainer delayChildren={0.4} staggerDelay={0.08}>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StaggerItem>
            <StatCard label="New business" value={formatCurrency(current.newBusiness, { compact: true })} change={14.2} icon={TrendingUp} hint="this month" />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Expansion" value={formatCurrency(current.expansion, { compact: true })} change={9.8} icon={Repeat} hint="upsell & cross-sell" />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Churned MRR" value={formatCurrency(current.churn)} change={-11.6} inverse icon={TrendingDown} hint="improving" />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Net revenue retention" value="118%" change={2.4} icon={Wallet} hint="trailing 12 months" />
          </StaggerItem>
        </div>
      </StaggerContainer>

      <StaggerContainer delayChildren={0.6} staggerDelay={0.1}>
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
          <StaggerItem>
            <ChartCard className="xl:col-span-2" title="Revenue composition" description="New business, expansion and renewals by month" data={monthly}>
              <StackedBarChart
                data={monthly}
                xKey="month"
                height={280}
                barSize={22}
                valueFormatter={(v) => formatCurrency(v, { compact: true })}
                series={[
                  { key: "newBusiness", label: "New business" },
                  { key: "expansion", label: "Expansion", color: "var(--chart-2)" },
                  { key: "renewal", label: "Renewal", color: "var(--chart-3)" },
                ]}
              />
            </ChartCard>
          </StaggerItem>
          <StaggerItem>
            <ChartCard title="By product line" description="Trailing 12 months" data={analyticsService.revenueByProduct()}>
              <DonutChart data={analyticsService.revenueByProduct()} height={180} centerLabel="total" valueFormatter={(v) => formatCurrency(v, { compact: true })} />
            </ChartCard>
          </StaggerItem>
        </div>
      </StaggerContainer>

      <StaggerContainer delayChildren={0.8} staggerDelay={0.1}>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <StaggerItem>
            <Card>
              <CardHeader title="Revenue by region" description="Share and growth year-over-year" />
              <div className="p-5 pt-4">
                <BarList
                  data={regions.map((r) => ({ name: r.region, value: r.value, hint: <TrendBadge value={r.growth} /> }))}
                  valueFormatter={(v) => formatCurrency(v, { compact: true })}
                />
              </div>
            </Card>
          </StaggerItem>

          <StaggerItem>
            <Card>
              <CardHeader title="Quarter forecast" description="Commit vs. best case vs. target" />
          <div className="space-y-5 p-5 pt-4">
            {[
              { label: "Committed", value: forecast.committed, cls: "bg-primary" },
              { label: "Best case", value: forecast.bestCase, cls: "bg-chart-2" },
              { label: "Target", value: forecast.target, cls: "bg-muted-foreground" },
            ].map((f) => (
              <div key={f.label}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-muted-foreground">{f.label}</span>
                  <span className="font-semibold tabular">{formatCurrency(f.value, { compact: true })}</span>
                </div>
                <Progress value={(f.value / forecast.bestCase) * 100} indicatorClassName={f.cls} className="h-2" />
              </div>
            ))}
            <div className="rounded-lg border border-success/30 bg-success-soft px-3 py-2.5 text-sm">
              Best case is <b>{Math.round(((forecast.bestCase - forecast.target) / forecast.target) * 100)}%</b> above target. Commit covers{" "}
              <b>{Math.round((forecast.committed / forecast.target) * 100)}%</b>.
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2 xl:col-span-1">
          <CardHeader title="Top customers" description="By monthly recurring revenue" action={<Button variant="ghost" size="xs" asChild><Link to="/customers">All <ArrowRight /></Link></Button>} />
          <ul className="divide-y px-5 pb-2">
            {topCustomers.map((c) => {
              const co = companies.get(c.companyId);
              return (
                <li key={c.id}>
                  <Link to={`/customers/${c.id}`} className="group flex items-center gap-3 py-2.5">
                    <CompanyLogo name={c.name} hue={co?.hue ?? c.avatarHue} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium group-hover:text-primary">{c.name}</span>
                      <span className="block text-xs text-muted-foreground">{c.plan} · {c.seats} seats</span>
                    </span>
                    <span className="text-right">
                      <span className="block text-sm font-semibold tabular">{formatCurrency(c.mrr)}</span>
                      <StatusBadge kind="customer" value={c.status} />
                    </span>
                  </Link>
                </li>
                );
              })}
              </ul>
            </Card>
          </StaggerItem>
        </div>
      </StaggerContainer>
    </>
  );
}
