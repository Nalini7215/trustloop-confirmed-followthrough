import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { CalendarCheck, CheckCircle2, ShieldCheck, Smartphone } from "lucide-react";
import { api, DEMO_CUSTOMER_ID, DEMO_MEETING_ID } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useApi } from "@/lib/use-api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loading } from "@/components/trustloop/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/customer")({
  validateSearch: (search: Record<string, unknown>): { view: "request" | "confirm" } => ({
    view: search["view"] === "confirm" ? "confirm" : "request",
  }),
  head: () => ({ meta: [{ title: "Customer app — TrustLoop" }, { name: "description", content: "Book time with your relationship manager and confirm your meeting summary." }, { property: "og:title", content: "Customer app — TrustLoop" }, { property: "og:description", content: "Book time with your relationship manager and confirm your meeting summary." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: CustomerApp,
});

const topics = [
  { th: "ขยายวงเงินหมุนเวียนเพื่อส่งออก", en: "Working-capital increase for exports" },
  { th: "ค่าธรรมเนียมโอนต่างประเทศ", en: "Foreign transfer fees" },
  { th: "วางแผนการลงทุน", en: "Investment planning" },
];
const slots = [
  { th: "พรุ่งนี้ 10:00 น.", en: "Tomorrow 10:00" },
  { th: "พรุ่งนี้ 14:30 น.", en: "Tomorrow 14:30" },
  { th: "ศุกร์ 09:00 น.", en: "Friday 09:00" },
];

function CustomerApp() {
  const { view } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { lang } = useI18n();
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex rounded-xl border bg-card p-1 text-sm shadow-card">
        {(["request", "confirm"] as const).map((v) => (
          <button key={v} onClick={() => void navigate({ to: ".", search: { view: v } })} className={cn("rounded-lg px-4 py-1.5", view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
            {v === "request" ? (lang === "th" ? "นัดหมาย" : "Book") : lang === "th" ? "ยืนยันสรุป" : "Confirm"}
          </button>
        ))}
      </div>
      <div className="w-full max-w-sm overflow-hidden rounded-[2.5rem] border-8 border-primary bg-background shadow-card">
        <div className="bg-hero flex items-center gap-2 px-5 pb-5 pt-6 text-primary-foreground">
          <Smartphone className="size-4 opacity-70" />
          <span className="text-sm font-semibold">DemoBank TH</span>
        </div>
        <div className="min-h-[520px] p-5">{view === "request" ? <RequestView /> : <ConfirmView />}</div>
      </div>
    </div>
  );
}

function RequestView() {
  const { t, tr, lang } = useI18n();
  const [topic, setTopic] = useState(0);
  const [slot, setSlot] = useState(0);
  const meeting = useApi(["meeting", DEMO_MEETING_ID], () => api.getMeeting(DEMO_MEETING_ID));
  const m = useMutation({
    mutationFn: () => api.requestMeeting({ customerId: DEMO_CUSTOMER_ID, topic: tr(topics[topic]!), slot: tr(slots[slot]!) }),
  });
  if (!meeting.data) return <Loading />;
  if (meeting.data.status !== "requested")
    return (
      <div className="flex flex-col items-center gap-3 pt-16 text-center">
        <CalendarCheck className="size-14 text-accent" />
        <h2 className="text-lg font-semibold text-primary">{t("requestSent")}</h2>
        <p className="text-sm text-muted-foreground">{tr(meeting.data.topic)}</p>
        <p className="text-sm font-medium">{tr(meeting.data.slot)} · {tr(meeting.data.rmName)}</p>
      </div>
    );
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-primary">{t("requestTitle")}</h2>
        <p className="text-sm text-muted-foreground">{t("requestSub")}</p>
      </div>
      <Choice label={t("topic")} items={topics.map((x) => x[lang])} value={topic} onChange={setTopic} />
      <Choice label={t("timeSlot")} items={slots.map((x) => x[lang])} value={slot} onChange={setSlot} />
      <Button className="w-full rounded-xl" size="lg" onClick={() => m.mutate()} disabled={m.isPending}>
        {t("sendRequest")}
      </Button>
    </div>
  );
}

function Choice({ label, items, value, onChange }: { label: string; items: string[]; value: number; onChange: (i: number) => void }) {
  return (
    <div>
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="space-y-2">
        {items.map((it, i) => (
          <button key={it} onClick={() => onChange(i)} className={cn("w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors", value === i ? "border-accent bg-accent-soft font-medium text-primary" : "bg-card")}>
            {it}
          </button>
        ))}
      </div>
    </div>
  );
}

function ConfirmView() {
  const { t, tr } = useI18n();
  const [disputing, setDisputing] = useState(false);
  const [note, setNote] = useState("");
  const summary = useApi(["summary", DEMO_MEETING_ID], () => api.getSummary(DEMO_MEETING_ID));
  const confirm = useMutation({ mutationFn: (v: { ok: boolean; note?: string }) => api.confirmSummary(DEMO_MEETING_ID, v.ok, v.note) });
  const s = summary.data;
  if (!s) return <Loading />;
  if (s.status === "draft") return <p className="pt-16 text-center text-sm text-muted-foreground">{t("noSummaryYet")}</p>;
  if (s.status === "customer_confirmed" || s.status === "customer_disputed")
    return (
      <div className="flex flex-col items-center gap-3 pt-16 text-center">
        <CheckCircle2 className={cn("size-14", s.status === "customer_confirmed" ? "text-cue-opportunity" : "text-cue-compliance")} />
        <h2 className="text-lg font-semibold text-primary">{s.status === "customer_confirmed" ? t("confirmed") : t("disputed")}</h2>
      </div>
    );
  const visible = (xs: typeof s.discussed) => xs.filter((x) => !x.blocked);
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-primary">{t("confirmTitle")}</h2>
        <p className="flex items-center gap-1 text-xs text-muted-foreground"><ShieldCheck className="size-3.5 text-accent" />{t("confirmSub")}</p>
      </div>
      {[{ k: t("discussed"), xs: visible(s.discussed) }, { k: t("actions"), xs: visible(s.actions) }].map((g) => (
        <div key={g.k} className="rounded-2xl border bg-card p-4">
          <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{g.k}</div>
          <ul className="space-y-2 text-sm">{g.xs.map((x) => <li key={x.id} className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />{tr(x.text)}</li>)}</ul>
        </div>
      ))}
      {disputing ? (
        <div className="space-y-2">
          <Textarea placeholder={t("disputeNote")} value={note} onChange={(e) => setNote(e.target.value)} className="rounded-xl" />
          <Button className="w-full rounded-xl" onClick={() => confirm.mutate({ ok: false, note })} disabled={!note.trim()}>{t("sendCorrection")}</Button>
        </div>
      ) : (
        <div className="space-y-2">
          <Button size="lg" className="w-full rounded-xl bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => confirm.mutate({ ok: true })}>{t("confirmBtn")}</Button>
          <Button variant="outline" className="w-full rounded-xl" onClick={() => setDisputing(true)}>{t("disputeBtn")}</Button>
        </div>
      )}
    </div>
  );
}
