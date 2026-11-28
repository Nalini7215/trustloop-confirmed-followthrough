import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Ban, Check, Pencil, Send } from "lucide-react";
import { api, DEMO_MEETING_ID, type SummaryItem, type SummaryStatus } from "@/lib/api";
import { useI18n, type DictKey } from "@/lib/i18n";
import { useApi } from "@/lib/use-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loading, PageHeader, Panel, RmTabs } from "@/components/trustloop/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/rm/summary")({
  head: () => ({ meta: [{ title: "Meeting summary — TrustLoop" }, { name: "description", content: "RM reviews and approves the AI-drafted summary before the customer confirms it." }, { property: "og:title", content: "Meeting summary — TrustLoop" }, { property: "og:description", content: "RM reviews and approves the AI-drafted summary before the customer confirms it." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: SummaryPage,
});

const statusKey: Record<SummaryStatus, DictKey> = { draft: "stDraft", rm_approved: "stApproved", customer_confirmed: "stConfirmed", customer_disputed: "stDisputed" };

function Item({ it, editable }: { it: SummaryItem; editable: boolean }) {
  const { t, tr } = useI18n();
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState("");
  if (it.blocked)
    return (
      <li className="rounded-xl border border-cue-scam/30 bg-cue-scam/5 p-3">
        <div className="text-sm text-cue-scam line-through">{tr(it.text)}</div>
        <div className="mt-1 flex items-center gap-1 text-xs font-medium text-cue-scam"><Ban className="size-3.5" />{it.blockReason ? tr(it.blockReason) : ""}</div>
      </li>
    );
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border p-3">
      {editing ? (
        <Input value={val} onChange={(e) => setVal(e.target.value)} autoFocus />
      ) : <span className="min-w-0 text-sm">{tr(it.text)}</span>}
      {editable && (editing ? (
        <Button size="sm" onClick={() => { void api.updateSummaryItem(DEMO_MEETING_ID, it.id, val); setEditing(false); }}><Check className="size-4" />{t("save")}</Button>
      ) : (
        <Button size="sm" variant="ghost" onClick={() => { setVal(tr(it.text)); setEditing(true); }}><Pencil className="size-4" />{t("edit")}</Button>
      ))}
    </li>
  );
}

function SummaryPage() {
  const { t } = useI18n();
  const s = useApi(["summary", DEMO_MEETING_ID], () => api.getSummary(DEMO_MEETING_ID)).data;
  const draft = s?.status === "draft";
  return (
    <div>
      <PageHeader title={t("summaryTitle")} sub={t("blockedNote")}
        action={draft ? <Button size="lg" className="rounded-xl bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => void api.approveSummary(DEMO_MEETING_ID)}><Send className="size-4" />{t("approve")}</Button> : null} />
      <RmTabs />
      {!s ? <Loading /> : (
        <>
          <div className={cn("mb-6 inline-flex rounded-full px-3 py-1 text-sm font-medium",
            s.status === "customer_confirmed" ? "bg-cue-opportunity/10 text-cue-opportunity" : s.status === "customer_disputed" ? "bg-cue-compliance/10 text-cue-compliance" : "bg-secondary text-primary")}>
            {t(statusKey[s.status])}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title={t("discussed")}><ul className="space-y-2">{s.discussed.map((it) => <Item key={it.id} it={it} editable={draft} />)}</ul></Panel>
            <Panel title={t("actions")}><ul className="space-y-2">{s.actions.map((it) => <Item key={it.id} it={it} editable={draft} />)}</ul></Panel>
          </div>
          {s.customerNote && <Panel className="mt-6" title={t("customerNote")}><p className="text-sm">{s.customerNote}</p></Panel>}
        </>
      )}
    </div>
  );
}
