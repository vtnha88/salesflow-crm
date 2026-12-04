import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ChartCard } from "@/shared/components/charts/chart-card";
import { AreaChart, BarChart, BarList, ComparisonChart, DonutChart, FunnelChart, LineChart, PieChart, RadialChart, StackedBarChart } from "@/shared/components/charts/charts";
import { DataTable } from "@/shared/components/tables/data-table";
import { SortableHeader } from "@/shared/components/tables/columns";
import { Select } from "@/shared/components/ui/select";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Progress } from "@/shared/components/ui/primitives";
import { PersonCell } from "@/shared/components/crm/cells";
import { TrendBadge } from "@/shared/components/crm/stat-card";
import { FadeIn } from "@/shared/components/motion";
import { analyticsService, countBy, dealStats, leadStats, leaderboard } from "@/shared/services/analytics";
import { useCollection } from "@/shared/hooks/use-data";
import { LEAD_STATUS } from "@/shared/constants/status";
import { formatCurrency, formatNumber } from "@/shared/utils/format";
import type { User } from "@/shared/types";
import { ReportLayout } from "./report-layout";

const money = (v: number) => formatCurrency(v, { compact: true });

/* ---------------- Sales ---------------- */
export function SalesReportPage() {
  const deals = useCollection("deals");
  const users = useCollection("users");
  const monthly = analyticsService.monthlyRevenue();
  const s = dealStats(deals);
  const [team, setTeam] = useState("all");
  const reps = leaderboard(users).filter((u) => team === "all" || u.team === team);
  const byRep = reps.map((u) => {
    const mine = deals.filter((d) => d.ownerId === u.id);
    return { name: u.name, won: mine.filter((d) => d.status === "won").length, lost: mine.filter((d) => d.status === "lost").length, open: mine.filter((d) => d.status === "open").length, revenue: u.closedRevenue };
  });

  return (
    <ReportLayout
      title="Sales Report"
      description="Closed deals, bookings and rep contribution."
      exportRows={monthly.map((m) => ({ month: m.label, revenue: m.revenue, target: m.target, deals: m.deals }))}
      filters={<Select className="h-8 sm:w-40" value={team} onValueChange={setTeam} options={[{ value: "all", label: "All teams" }, { value: "Enterprise", label: "Enterprise" }, { value: "Mid-Market", label: "Mid-Market" }, { value: "SMB", label: "SMB" }]} />}
      kpis={[
        { label: "Bookings", value: money(monthly.reduce((a, m) => a + m.revenue, 0)), change: 18.2 },
        { label: "Deals won", value: String(s.wonCount), change: 9.1 },
        { label: "Average deal", value: money(s.avgDealSize), change: 4.3 },
        { label: "Win rate", value: `${s.winRate.toFixed(1)}%`, change: 2.6 },
      ]}
    >
      <FadeIn delay={0.2} duration={0.5}>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <ChartCard className="xl:col-span-2" title="Bookings vs. target" data={monthly}>
            <ComparisonChart data={monthly} xKey="month" currentKey="revenue" previousKey="target" currentLabel="Bookings" previousLabel="Target" valueFormatter={money} />
          </ChartCard>
          <ChartCard title="Deals by source" data={countBy(deals.filter((d) => d.status === "won"), (d) => d.source)}>
            <PieChart data={countBy(deals.filter((d) => d.status === "won"), (d) => d.source)} height={180} />
          </ChartCard>
        </div>
        <Card className="mt-4">
          <CardHeader title="Results by representative" />
          <div className="relative overflow-x-auto p-2 pt-3">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr><th className="px-3 py-2 font-medium">Rep</th><th className="px-3 py-2 font-medium">Won</th><th className="px-3 py-2 font-medium">Lost</th><th className="px-3 py-2 font-medium">Open</th><th className="px-3 py-2 font-medium">Win rate</th><th className="px-3 py-2 text-right font-medium">Revenue</th></tr>
              </thead>
              <tbody>
                {byRep.map((r) => (
                  <tr key={r.name} className="border-t">
                    <td className="px-3 py-2.5 font-medium">{r.name}</td>
                    <td className="px-3 py-2.5 tabular text-success">{r.won}</td>
                    <td className="px-3 py-2.5 tabular text-danger">{r.lost}</td>
                    <td className="px-3 py-2.5 tabular">{r.open}</td>
                    <td className="w-40 px-3 py-2.5">
                    <div className="flex items-center gap-2"><Progress value={r.won + r.lost ? (r.won / (r.won + r.lost)) * 100 : 0} className="w-20" /><span className="text-xs tabular">{r.won + r.lost ? Math.round((r.won / (r.won + r.lost)) * 100) : 0}%</span></div>
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular">{money(r.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      </FadeIn>
    </ReportLayout>
  );
}

/* ---------------- Revenue ---------------- */
export function RevenueReportPage() {
  const monthly = analyticsService.monthlyRevenue();
  const regions = analyticsService.revenueByRegion();
  return (
    <ReportLayout
      title="Revenue Report"
      description="Recurring revenue, mix and regional performance."
      exportRows={monthly.map((m) => ({ month: m.label, newBusiness: m.newBusiness, expansion: m.expansion, renewal: m.renewal, mrr: m.mrr, churn: m.churn }))}
      kpis={[
        { label: "Total revenue", value: money(monthly.reduce((a, m) => a + m.revenue, 0)), change: 21.4 },
        { label: "Current MRR", value: money(monthly.at(-1)!.mrr), change: 6.1 },
        { label: "Expansion share", value: "27%", change: 3.5 },
        { label: "Churned MRR", value: money(monthly.at(-1)!.churn), change: -9.2, inverse: true },
      ]}
    >
      <FadeIn delay={0.2} duration={0.5}>
        <ChartCard title="Revenue mix" description="New business, expansion and renewals" data={monthly}>
          <StackedBarChart data={monthly} xKey="month" valueFormatter={money} barSize={24} series={[{ key: "newBusiness", label: "New" }, { key: "expansion", label: "Expansion", color: "var(--chart-2)" }, { key: "renewal", label: "Renewal", color: "var(--chart-3)" }]} />
        </ChartCard>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ChartCard title="MRR & churn" data={monthly}>
            <LineChart data={monthly} xKey="month" height={240} valueFormatter={money} series={[{ key: "mrr", label: "MRR" }, { key: "churn", label: "Churn", color: "var(--chart-5)" }]} />
          </ChartCard>
          <Card>
            <CardHeader title="Regional performance" />
            <div className="relative overflow-x-auto p-2 pt-3">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground"><tr><th className="px-3 py-2 font-medium">Region</th><th className="px-3 py-2 font-medium">Share</th><th className="px-3 py-2 text-right font-medium">Revenue</th><th className="px-3 py-2 text-right font-medium">YoY</th></tr></thead>
                <tbody>
                  {regions.map((r) => {
                    const total = regions.reduce((a, x) => a + x.value, 0);
                    return (
                      <tr key={r.region} className="border-t">
                        <td className="px-3 py-2.5 font-medium">{r.region}</td>
                        <td className="w-40 px-3 py-2.5"><div className="flex items-center gap-2"><Progress value={(r.value / total) * 100} className="w-20" /><span className="text-xs tabular">{((r.value / total) * 100).toFixed(0)}%</span></div></td>
                        <td className="px-3 py-2.5 text-right font-semibold tabular">{money(r.value)}</td>
                        <td className="px-3 py-2.5 text-right"><TrendBadge value={r.growth} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </FadeIn>
    </ReportLayout>
  );
}

/* ---------------- Leads ---------------- */
export function LeadReportPage() {
  const leads = useCollection("leads");
  const ls = leadStats(leads);
  const byStatus = (Object.keys(LEAD_STATUS) as (keyof typeof LEAD_STATUS)[]).map((s) => ({ name: LEAD_STATUS[s].label, value: leads.filter((l) => l.status === s).length }));
  const bySource = countBy(leads, (l) => l.source);
  const byIndustry = countBy(leads, (l) => l.industry).slice(0, 8);
  const byCountry = countBy(leads, (l) => l.country);
  const scoreBands = [
    { band: "0–24", count: leads.filter((l) => l.score < 25).length },
    { band: "25–49", count: leads.filter((l) => l.score >= 25 && l.score < 50).length },
    { band: "50–74", count: leads.filter((l) => l.score >= 50 && l.score < 75).length },
    { band: "75–100", count: leads.filter((l) => l.score >= 75).length },
  ];
  return (
    <ReportLayout
      title="Lead Report"
      description="Volume, quality and sources of new leads."
      exportRows={leads.map((l) => ({ name: l.name, company: l.companyName, status: l.status, source: l.source, score: l.score, value: l.estimatedValue }))}
      kpis={[
        { label: "Total leads", value: String(ls.total), change: 12.6 },
        { label: "Qualified", value: String(ls.qualified), change: 8.4 },
        { label: "Avg. lead score", value: String(ls.avgScore), change: 1.9 },
        { label: "Conversion rate", value: `${ls.conversionRate.toFixed(1)}%`, change: 0.8 },
      ]}
    >
      <FadeIn delay={0.2} duration={0.5}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <ChartCard title="Leads by status" data={byStatus}><DonutChart data={byStatus} height={180} centerLabel="leads" /></ChartCard>
          <ChartCard title="Leads by source" data={bySource}><BarChart data={bySource} xKey="name" horizontal height={230} barSize={14} series={[{ key: "value", label: "Leads" }]} /></ChartCard>
          <ChartCard title="Score distribution" data={scoreBands}><BarChart data={scoreBands} xKey="band" height={230} barSize={34} series={[{ key: "count", label: "Leads", color: "var(--chart-3)" }]} /></ChartCard>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card><CardHeader title="Top industries" /><div className="p-5 pt-4"><BarList data={byIndustry} /></div></Card>
          <Card><CardHeader title="Leads by country" /><div className="p-5 pt-4"><BarList data={byCountry} color="var(--chart-2)" /></div></Card>
        </div>
      </FadeIn>
    </ReportLayout>
  );
}

/* ---------------- Conversion ---------------- */
export function ConversionReportPage() {
  const funnel = analyticsService.conversionFunnel();
  const weekly = analyticsService.weeklyPipeline().map((w) => ({ ...w, rate: Math.round((w.won / (w.won + w.lost)) * 1000) / 10 }));
  const stageRates = funnel.slice(1).map((f, i) => ({ step: `${funnel[i]!.stage} → ${f.stage}`, rate: Math.round((f.value / funnel[i]!.value) * 1000) / 10 }));
  return (
    <ReportLayout
      title="Conversion Report"
      description="How efficiently prospects move through the funnel."
      exportRows={funnel}
      kpis={[
        { label: "Visitor → lead", value: `${((funnel[1]!.value / funnel[0]!.value) * 100).toFixed(2)}%`, change: 0.3 },
        { label: "Lead → SQL", value: `${((funnel[3]!.value / funnel[1]!.value) * 100).toFixed(1)}%`, change: 2.2 },
        { label: "Opportunity → won", value: `${((funnel[5]!.value / funnel[4]!.value) * 100).toFixed(1)}%`, change: -1.4 },
        { label: "Lead → customer", value: `${((funnel[5]!.value / funnel[1]!.value) * 100).toFixed(1)}%`, change: 0.6 },
      ]}
    >
      <FadeIn delay={0.2} duration={0.5}>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <ChartCard title="Full funnel" data={funnel}><FunnelChart data={funnel} valueFormatter={(v) => formatNumber(v, true)} /></ChartCard>
          <ChartCard title="Step conversion rate" data={stageRates}>
            <BarChart data={stageRates} xKey="step" horizontal height={260} barSize={14} valueFormatter={(v) => `${v}%`} series={[{ key: "rate", label: "Conversion", color: "var(--chart-2)" }]} />
          </ChartCard>
        </div>
        <ChartCard className="mt-4" title="Weekly win rate" data={weekly}>
          <AreaChart data={weekly} xKey="week" height={240} valueFormatter={(v) => `${v}%`} series={[{ key: "rate", label: "Win rate" }]} showLegend={false} />
        </ChartCard>
      </FadeIn>
    </ReportLayout>
  );
}

/* ---------------- Performance ---------------- */
type RepRow = User & { attainment: number; activities: number };

export function PerformanceReportPage() {
  const users = useCollection("users");
  const activities = useCollection("activities");
  const reps: RepRow[] = useMemo(
    () => leaderboard(users).map((u) => ({ ...u, activities: activities.filter((a) => a.userId === u.id).length * 12 + u.dealsWon })),
    [users, activities]
  );
  const columns = useMemo<ColumnDef<RepRow, any>[]>(
    () => [
      { accessorKey: "name", meta: { label: "Rep" }, header: ({ column }) => <SortableHeader column={column} title="Representative" />, cell: ({ row }) => <PersonCell name={row.original.name} subtitle={row.original.team} hue={row.original.avatarHue} href={`/team/${row.original.id}`} /> },
      { accessorKey: "quota", meta: { label: "Quota" }, header: ({ column }) => <SortableHeader column={column} title="Quota" />, cell: ({ getValue }) => <span className="tabular">{money(getValue())}</span> },
      { accessorKey: "closedRevenue", meta: { label: "Closed" }, header: ({ column }) => <SortableHeader column={column} title="Closed" />, cell: ({ getValue }) => <span className="font-semibold tabular">{money(getValue())}</span> },
      {
        accessorKey: "attainment",
        meta: { label: "Attainment" },
        header: ({ column }) => <SortableHeader column={column} title="Attainment" />,
        cell: ({ getValue }) => (
          <div className="flex w-36 items-center gap-2"><Progress value={getValue()} indicatorClassName={getValue() >= 100 ? "bg-success" : getValue() < 60 ? "bg-danger" : undefined} /><span className="w-10 text-xs tabular">{getValue()}%</span></div>
        ),
      },
      { accessorKey: "dealsWon", meta: { label: "Deals won" }, header: ({ column }) => <SortableHeader column={column} title="Won" /> },
      { accessorKey: "activities", meta: { label: "Activities" }, header: ({ column }) => <SortableHeader column={column} title="Activities" /> },
    ],
    []
  );
  const radial = reps.slice(0, 4).map((r) => ({ name: r.name.split(" ").slice(-1)[0]!, value: Math.min(100, r.attainment) }));
  return (
    <ReportLayout
      title="Performance Report"
      description="Quota attainment and productivity by representative."
      exportRows={reps.map((r) => ({ name: r.name, team: r.team, quota: r.quota, closed: r.closedRevenue, attainment: r.attainment, dealsWon: r.dealsWon }))}
      kpis={[
        { label: "Team attainment", value: `${Math.round((reps.reduce((a, r) => a + r.closedRevenue, 0) / reps.reduce((a, r) => a + r.quota, 0)) * 100)}%`, change: 5.2 },
        { label: "Reps at quota", value: `${reps.filter((r) => r.attainment >= 100).length}/${reps.length}`, change: 14 },
        { label: "Top performer", value: reps[0]?.name.split(" ").slice(-1)[0] ?? "—" },
        { label: "Avg. deals per rep", value: (reps.reduce((a, r) => a + r.dealsWon, 0) / Math.max(1, reps.length)).toFixed(1), change: 3.1 },
      ]}
    >
      <FadeIn delay={0.2} duration={0.5}>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          <ChartCard className="xl:col-span-2" title="Closed vs. quota" data={reps}>
            <BarChart data={reps.map((r) => ({ ...r, short: r.name.split(" ").slice(-1)[0] }))} xKey="short" valueFormatter={money} barSize={14} series={[{ key: "quota", label: "Quota", color: "color-mix(in oklch, var(--muted-foreground) 35%, transparent)" }, { key: "closedRevenue", label: "Closed" }]} />
          </ChartCard>
          <ChartCard title="Top 4 attainment"><RadialChart data={radial} height={200} /></ChartCard>
        </div>
        <div className="mt-4">
          <DataTable data={reps} columns={columns} searchPlaceholder="Search reps…" exportFileName="performance" initialSorting={[{ id: "attainment", desc: true }]} hidePagination />
        </div>
      </FadeIn>
    </ReportLayout>
  );
}
