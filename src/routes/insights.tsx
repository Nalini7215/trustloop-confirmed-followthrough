import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useApi } from "@/lib/use-api";
import { Loading, PageHeader, Panel } from "@/components/trustloop/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/insights")({
  head: () => ({ meta: [{ title: "Insights — TrustLoop" }, { name: "description", content: "Customer pain points across all relationship managers." }, { property: "og:title", content: "Insights — TrustLoop" }, { property: "og:description", content: "Customer pain points across all relationship managers." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: InsightsPage,
});

const cueColor = { opportunity: "var(--cue-opportunity)", scam: "var(--cue-scam)", compliance: "var(--cue-compliance)", tone: "var(--cue-tone)" } as const;

function InsightsPage() {
  const { t, tr } = useI18n();
  const d = useApi(["insights"], () => api.getInsights()).data;
  if (!d) return <Loading />;
  const pains = d.painPoints.map((p) => ({ name: tr(p.theme), count: p.count, change: p.change }));
  return (
    <div>
      <PageHeader title={t("insightsTitle")} />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {d.kpis.map((k) => (
          <div key={k.label.en} className="rounded-2xl border bg-card p-5 shadow-card">
            <div className="text-sm text-muted-foreground">{tr(k.label)}</div>
            <div className="mt-2 text-3xl font-semibold text-primary">{k.value}</div>
            <div className="text-xs font-medium text-accent">{k.delta}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title={t("painPoints")} className="lg:col-span-2">
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={pains} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid horizontal={false} stroke="var(--border)" />
                <XAxis type="number" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis type="category" dataKey="name" width={170} stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" name={t("mentions")} fill="var(--accent)" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {pains.map((p) => (
              <span key={p.name} className={cn("rounded-full px-2.5 py-1 text-xs font-medium", p.change > 0 ? "bg-cue-scam/10 text-cue-scam" : "bg-cue-opportunity/10 text-cue-opportunity")}>
                {p.name} {p.change > 0 ? "▲" : "▼"} {Math.abs(p.change)}%
              </span>
            ))}
          </div>
        </Panel>
        <Panel title={t("cueMix")}>
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={d.cueMix.map((c) => ({ name: t(`cue_${c.kind}`), value: c.value, kind: c.kind }))} dataKey="value" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {d.cueMix.map((c) => <Cell key={c.kind} fill={cueColor[c.kind]} />)}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title={t("trend")} className="lg:col-span-3">
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={d.trend}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="week" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                <Tooltip />
                <Legend />
                <Area dataKey="raised" name={t("raised")} stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.12} />
                <Area dataKey="resolved" name={t("resolved")} stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>
    </div>
  );
}
