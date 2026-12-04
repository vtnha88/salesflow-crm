import { Link } from "react-router-dom";
import { AlertTriangle, Gauge, Hourglass, Scale, Target } from "lucide-react";
import { differenceInDays, parseISO } from "date-fns";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { ChartCard } from "@/shared/components/charts/chart-card";
import { AreaChart, BarChart, FunnelChart } from "@/shared/components/charts/charts";
import { StatCard } from "@/shared/components/crm/stat-card";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { analyticsService, dealStats, pipelineByStage } from "@/shared/services/analytics";
import { formatCurrency } from "@/shared/utils/format";

export function PipelineAnalyticsPage() {
  const deals = useCollection("deals");
  const stages = useCollection("stages");
  const stageMap = useLookup("stages");
  const users = useLookup("users");
  const companies = useLookup("companies");
  const s = dealStats(deals);
  const openStages = stages.filter((st) => st.id !== "st-won" && st.id !== "st-lost");
  const byStage = pipelineByStage(deals.filter((d) => d.status === "open"), openStages);
  const funnel = pipelineByStage(deals, openStages).map((p, i, arr) => ({ stage: p.stage, value: arr.slice(i).reduce((sum, x) => sum + x.count, 0) + s.wonCount }));
  const velocity = (s.openCount * s.avgDealSize * (s.winRate / 100)) / 39;

  const aging = deals
    .filter((d) => d.status === "open")
    .map((d) => ({ deal: d, age: differenceInDays(new Date(), parseISO(d.createdAt)), stage: stageMap.get(d.stageId) }))
    .filter((x) => x.stage && x.age > x.stage.rottingDays * 3)
    .sort((a, b) => b.age - a.age)
    .slice(0, 6);

  const byOwner = [...users.values()]
    .filter((u) => u.quota > 0)
    .map((u) => {
      const mine = deals.filter((d) => d.ownerId === u.id && d.status === "open");
      return { name: u.name.split(" ").slice(-1)[0]!, open: mine.reduce((sum, d) => sum + d.value, 0), weighted: mine.reduce((sum, d) => sum + (d.value * d.probability) / 100, 0) };
    });

  return (
    <>
      <PageHeader
        title="Pipeline Analytics"
        description="Health, velocity and risk across your open pipeline."
        breadcrumbs={[{ label: "Pipeline", href: "/pipeline" }, { label: "Analytics" }]}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Weighted pipeline" value={formatCurrency(s.weightedValue, { compact: true })} icon={Scale} change={5.6} hint={`of ${formatCurrency(s.openValue, { compact: true })}`} />
        <StatCard label="Pipeline velocity" value={`${formatCurrency(velocity, { compact: true })}/day`} icon={Gauge} change={3.4} />
        <StatCard label="Pipeline coverage" value={`${(s.openValue / 1_250_000).toFixed(1)}×`} icon={Target} hint="vs quarterly target" />
        <StatCard label="Stalled deals" value={aging.length} icon={Hourglass} change={-8} inverse hint="beyond rotting limit" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard title="Value by stage" description="Total vs. probability-weighted value" data={byStage}>
          <BarChart
            data={byStage}
            xKey="stage"
            height={280}
            barSize={18}
            valueFormatter={(v) => formatCurrency(v, { compact: true })}
            series={[{ key: "value", label: "Total" }, { key: "weighted", label: "Weighted", color: "var(--chart-2)" }]}
          />
        </ChartCard>
        <ChartCard title="Stage conversion" description="Deals reaching each stage (cumulative)" data={funnel}>
          <FunnelChart data={funnel} />
        </ChartCard>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <ChartCard className="xl:col-span-2" title="Pipeline trend" description="Open pipeline value by week" data={analyticsService.weeklyPipeline()}>
          <AreaChart data={analyticsService.weeklyPipeline()} xKey="week" height={260} valueFormatter={(v) => formatCurrency(v, { compact: true })} series={[{ key: "pipelineValue", label: "Pipeline" }]} showLegend={false} />
        </ChartCard>
        <ChartCard title="Open pipeline by rep" data={byOwner}>
          <BarChart data={byOwner} xKey="name" horizontal height={260} barSize={12} valueFormatter={(v) => formatCurrency(v, { compact: true })} series={[{ key: "open", label: "Open" }, { key: "weighted", label: "Weighted", color: "var(--chart-3)" }]} />
        </ChartCard>
      </div>

      <Card className="mt-4">
        <CardHeader title="Stalled deals" description="Open deals with no stage change for longer than expected" action={<AlertTriangle className="size-4 text-warning" />} />
        <div className="relative overflow-x-auto p-2 pt-3">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground">
              <tr><th className="px-3 py-2 font-medium">Deal</th><th className="px-3 py-2 font-medium">Stage</th><th className="px-3 py-2 font-medium">Owner</th><th className="px-3 py-2 font-medium">Age</th><th className="px-3 py-2 text-right font-medium">Value</th></tr>
            </thead>
            <tbody>
              {aging.map(({ deal, age, stage }) => (
                <tr key={deal.id} className="border-t">
                  <td className="px-3 py-2.5"><Link to={`/deals/${deal.id}`} className="font-medium hover:text-primary">{deal.title.split(" – ")[1]}</Link><p className="text-xs text-muted-foreground">{companies.get(deal.companyId)?.name}</p></td>
                  <td className="px-3 py-2.5"><span className="inline-flex items-center gap-1.5 text-xs"><span className="size-2 rounded-full" style={{ background: stage?.color }} />{stage?.name}</span></td>
                  <td className="px-3 py-2.5">{users.get(deal.ownerId) && <EntityAvatar name={users.get(deal.ownerId)!.name} hue={users.get(deal.ownerId)!.avatarHue} size="xs" />}</td>
                  <td className="px-3 py-2.5"><Badge variant={age > 90 ? "danger" : "warning"}>{age} days</Badge></td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular">{formatCurrency(deal.value)}</td>
                </tr>
              ))}
              {!aging.length && <tr><td colSpan={5} className="py-8 text-center text-muted-foreground">No stalled deals 🎉</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
