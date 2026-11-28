import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, History, ListChecks, Sparkles, Phone } from "lucide-react";
import { api, DEMO_MEETING_ID, type L } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useApi } from "@/lib/use-api";
import { Button } from "@/components/ui/button";
import { Loading, PageHeader, Panel, RmTabs } from "@/components/trustloop/ui";
import { CustomerCard } from "@/components/trustloop/CustomerCard";

export const Route = createFileRoute("/rm/brief")({
  head: () => ({ meta: [{ title: "Pre-call brief — TrustLoop" }, { name: "description", content: "What the RM needs to know before the customer call." }, { property: "og:title", content: "Pre-call brief — TrustLoop" }, { property: "og:description", content: "What the RM needs to know before the customer call." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Brief,
});

function List({ items }: { items: L[] }) {
  const { tr } = useI18n();
  return <ul className="space-y-2 text-sm">{items.map((x) => <li key={x.en} className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />{tr(x)}</li>)}</ul>;
}

function Brief() {
  const { t, tr } = useI18n();
  const brief = useApi(["brief", DEMO_MEETING_ID], () => api.getBrief(DEMO_MEETING_ID)).data;
  const meeting = useApi(["meeting", DEMO_MEETING_ID], () => api.getMeeting(DEMO_MEETING_ID)).data;
  return (
    <div>
      <PageHeader title={t("briefTitle")} sub={meeting ? `${tr(meeting.topic)} · ${tr(meeting.slot)}` : undefined}
        action={<Button asChild size="lg" className="rounded-xl"><Link to="/rm/live" onClick={() => void api.startCall(DEMO_MEETING_ID)}><Phone className="size-4" />{t("startCall")}</Link></Button>} />
      <RmTabs />
      {!brief ? <Loading /> : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-2">
            <Panel title={t("highlights")} icon={<Sparkles className="size-4 text-cue-opportunity" />}><List items={brief.highlights} /></Panel>
            <Panel title={t("recentEvents")} icon={<History className="size-4 text-cue-tone" />}><List items={brief.recentEvents} /></Panel>
            <Panel title={t("talkingPoints")} icon={<ListChecks className="size-4 text-accent" />}><List items={brief.talkingPoints} /></Panel>
            <Panel title={t("compliance")} icon={<AlertTriangle className="size-4 text-cue-compliance" />} className="border-cue-compliance/40"><List items={brief.compliance} /></Panel>
          </div>
          <CustomerCard />
        </div>
      )}
    </div>
  );
}
