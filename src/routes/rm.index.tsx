import { createFileRoute } from "@tanstack/react-router";
import { CalendarDays, CheckSquare, Lightbulb, Square } from "lucide-react";
import { api, DEMO_CUSTOMER_ID } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useApi } from "@/lib/use-api";
import { Button } from "@/components/ui/button";
import { Loading, PageHeader, Panel, RmTabs } from "@/components/trustloop/ui";
import { CustomerCard } from "@/components/trustloop/CustomerCard";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/rm/")({
  head: () => ({ meta: [{ title: "RM console — TrustLoop" }, { name: "description", content: "Follow-ups, meetings and rule-driven next-best products for relationship managers." }, { property: "og:title", content: "RM console — TrustLoop" }, { property: "og:description", content: "Follow-ups, meetings and rule-driven next-best products for relationship managers." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: RmHome,
});

function RmHome() {
  const { t, tr } = useI18n();
  const tasks = useApi(["tasks"], () => api.getTasks());
  const recs = useApi(["recs", DEMO_CUSTOMER_ID], () => api.getRecommendations(DEMO_CUSTOMER_ID));
  const meetings = useApi(["meetings"], () => api.listMeetings());
  const summary = useApi(["summary", "m-1001"], () => api.getSummary("m-1001"));
  return (
    <div>
      <PageHeader title={t("navRm")} sub="Khun Napa Srisuk · Silom SME team" />
      <RmTabs />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Panel title={t("todayAgenda")} icon={<CheckSquare className="size-4 text-accent" />}
            action={summary.data?.status === "customer_confirmed" ? <span className="rounded-full bg-cue-opportunity/10 px-2 py-0.5 text-xs font-medium text-cue-opportunity">{t("customerConfirmedBadge")}</span> : null}>
            {!tasks.data ? <Loading /> : tasks.data.length === 0 ? <p className="text-sm text-muted-foreground">{t("noTasks")}</p> : (
              <ul className="divide-y">
                {tasks.data.map((x) => (
                  <li key={x.id}>
                    <button onClick={() => void api.toggleTask(x.id)} className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-3 text-left">
                      {x.done ? <CheckSquare className="size-5 text-accent" /> : <Square className="size-5 text-muted-foreground" />}
                      <span className={cn("min-w-0", x.done && "text-muted-foreground line-through")}>{tr(x.text)}</span>
                      <span className="text-xs text-muted-foreground">{tr(x.due)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel title={t("nextBest")} icon={<Lightbulb className="size-4 text-accent" />} action={<span className="text-xs text-muted-foreground">{t("ruleDriven")}</span>}>
            {!recs.data ? <Loading /> : (
              <div className="space-y-3">
                {recs.data.map((r) => (
                  <div key={r.id} className={cn("rounded-xl border p-4", r.status === "dismissed" && "opacity-50")}>
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-primary">{tr(r.product)}</div>
                        <div className="mt-1 text-sm text-muted-foreground">{tr(r.reason)}</div>
                        <div className="mt-2 inline-block rounded-md bg-secondary px-2 py-1 font-mono text-[11px] text-secondary-foreground">{tr(r.rule)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-semibold text-accent">{r.score}</div>
                        <div className="text-[10px] uppercase text-muted-foreground">fit</div>
                      </div>
                    </div>
                    <div className="mt-3 flex gap-2">
                      {r.status === "suggested" ? (
                        <>
                          <Button size="sm" className="rounded-lg" onClick={() => void api.setRecommendation(r.id, "accepted")}>{t("accept")}</Button>
                          <Button size="sm" variant="ghost" className="rounded-lg" onClick={() => void api.setRecommendation(r.id, "dismissed")}>{t("dismiss")}</Button>
                        </>
                      ) : <span className="text-sm font-medium text-muted-foreground">{r.status === "accepted" ? t("accepted") : t("dismissed")}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
        <div className="space-y-6">
          <CustomerCard />
          <Panel title={t("meetings")} icon={<CalendarDays className="size-4 text-accent" />}>
            <ul className="space-y-3 text-sm">
              {meetings.data?.map((m) => (
                <li key={m.id} className="rounded-xl bg-secondary p-3">
                  <div className="font-medium text-primary">{tr(m.topic)}</div>
                  <div className="text-xs text-muted-foreground">{tr(m.slot)} · {tr(m.channel)} · {m.status}</div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
