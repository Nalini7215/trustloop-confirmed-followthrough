import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, AlertTriangle, Cpu, ScrollText, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useApi } from "@/lib/use-api";
import { Loading, PageHeader, Panel } from "@/components/trustloop/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/security")({
  head: () => ({ meta: [{ title: "Security console — TrustLoop" }, { name: "description", content: "Controls, guardrail logs and model facts proving the AI is controlled." }, { property: "og:title", content: "Security console — TrustLoop" }, { property: "og:description", content: "Controls, guardrail logs and model facts proving the AI is controlled." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Security,
});

const kindStyle = { blocked: "bg-cue-scam/10 text-cue-scam", redacted: "bg-cue-compliance/10 text-cue-compliance", allowed: "bg-cue-opportunity/10 text-cue-opportunity" } as const;

function Security() {
  const { t, tr } = useI18n();
  const d = useApi(["security"], () => api.getSecurity()).data;
  if (!d) return <Loading />;
  return (
    <div>
      <PageHeader title={t("securityTitle")} sub={t("securitySub")} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title={t("controls")} icon={<ShieldCheck className="size-4 text-accent" />} className="lg:col-span-2">
          <ul className="divide-y">
            {d.controls.map((c) => (
              <li key={c.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-3">
                {c.status === "pass" ? <CheckCircle2 className="size-5 text-cue-opportunity" /> : <AlertTriangle className="size-5 text-cue-compliance" />}
                <div className="min-w-0"><div className="font-medium text-primary">{tr(c.name)}</div><div className="text-sm text-muted-foreground">{tr(c.detail)}</div></div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={t("model")} icon={<Cpu className="size-4 text-accent" />}>
          <dl className="space-y-3 text-sm">
            <div><dt className="text-muted-foreground">{t("model")}</dt><dd className="font-medium">{d.model.name}</dd></div>
            <div><dt className="text-muted-foreground">{t("region")}</dt><dd className="font-medium">{tr(d.model.region)}</dd></div>
            <div><dt className="text-muted-foreground">{t("retention")}</dt><dd className="font-medium">{tr(d.model.retention)}</dd></div>
            <div><dt className="text-muted-foreground">{t("humanApproval")}</dt><dd className="font-medium">{tr(d.model.humanApproval)}</dd></div>
          </dl>
        </Panel>
        <Panel title={t("guardEvents")} icon={<ScrollText className="size-4 text-accent" />} className="lg:col-span-3">
          <ul className="space-y-2">
            {d.events.map((e) => (
              <li key={e.id} className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-3 rounded-xl border p-3 sm:grid-cols-[auto_auto_minmax(0,1fr)_auto]">
                <span className="font-mono text-xs text-muted-foreground">{e.at}</span>
                <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", kindStyle[e.kind])}>{t(e.kind)}</span>
                <span className={cn("min-w-0 text-sm", e.kind === "blocked" && "text-cue-scam line-through")}>{tr(e.text)}</span>
                <span className="col-span-3 font-mono text-xs text-muted-foreground sm:col-span-1">{tr(e.rule)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
