import { createFileRoute } from "@tanstack/react-router";
import { FlaskConical, Star } from "lucide-react";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useApi } from "@/lib/use-api";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Loading, PageHeader } from "@/components/trustloop/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pilots")({
  head: () => ({ meta: [{ title: "Pilots — TrustLoop" }, { name: "description", content: "Early-access product pilots shaped by customer conversations." }, { property: "og:title", content: "Pilots — TrustLoop" }, { property: "og:description", content: "Early-access product pilots shaped by customer conversations." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Pilots,
});

function Pilots() {
  const { t, tr } = useI18n();
  const pilots = useApi(["pilots"], () => api.listPilots()).data;
  return (
    <div>
      <PageHeader title={t("pilotsTitle")} sub={t("pilotsSub")} />
      {!pilots ? <Loading /> : (
        <div className="grid gap-6 md:grid-cols-3">
          {pilots.map((p) => {
            const full = p.enrolled >= p.capacity;
            return (
              <div key={p.id} className={cn("flex flex-col rounded-2xl border bg-card p-6 shadow-card", p.status === "recruiting" && "ring-2 ring-accent")}>
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent"><FlaskConical className="size-5" /></span>
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">{t(p.status)}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-primary">{tr(p.name)}</h3>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">{tr(p.description)}</p>
                <div className="mt-5 text-sm"><span className="font-semibold">{p.enrolled}</span> / {p.capacity} {t("enrolled")}</div>
                <Progress value={(p.enrolled / p.capacity) * 100} className="mt-2" />
                <div className="mt-3 flex items-center gap-1 text-sm text-muted-foreground"><Star className="size-4 fill-cue-compliance text-cue-compliance" />{p.satisfaction} {t("satisfaction")}</div>
                <Button className="mt-5 rounded-xl" disabled={p.joined || full || p.status !== "recruiting"} onClick={() => void api.joinPilot(p.id)}>
                  {p.joined ? t("joined") : full ? t("full") : t("join")}
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
