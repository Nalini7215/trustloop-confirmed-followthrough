import { useEffect, useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Phone, PhoneOff, Radio } from "lucide-react";
import { api, DEMO_MEETING_ID } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useApi } from "@/lib/use-api";
import { Button } from "@/components/ui/button";
import { CueTag, Loading, PageHeader, Panel, RmTabs, cueStyle } from "@/components/trustloop/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/rm/live")({
  head: () => ({ meta: [{ title: "Live call — TrustLoop" }, { name: "description", content: "Live captions and colour-coded cues during the RM call." }, { property: "og:title", content: "Live call — TrustLoop" }, { property: "og:description", content: "Live captions and colour-coded cues during the RM call." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Live,
});

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function Live() {
  const { t, tr } = useI18n();
  const qc = useQueryClient();
  const call = useApi(["call", DEMO_MEETING_ID], () => api.getCallState(DEMO_MEETING_ID));
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => api.subscribeCall(DEMO_MEETING_ID, () => void qc.invalidateQueries({ queryKey: ["call", DEMO_MEETING_ID] })), [qc]);
  const n = call.data?.captions.length ?? 0;
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [n]);
  const d = call.data;
  const status = d?.meeting.status;
  return (
    <div>
      <PageHeader
        title={t("liveCaptions")}
        sub={d ? tr(d.meeting.topic) : undefined}
        action={status === "live" ? (
          <Button size="lg" variant="destructive" className="rounded-xl" onClick={() => void api.endCall(DEMO_MEETING_ID)}><PhoneOff className="size-4" />{t("endCall")}</Button>
        ) : status === "ended" ? (
          <Button asChild size="lg" className="rounded-xl"><Link to="/rm/wrapup">{t("wrapupTitle")}</Link></Button>
        ) : (
          <Button size="lg" className="rounded-xl" onClick={() => void api.startCall(DEMO_MEETING_ID)}><Phone className="size-4" />{t("startCall")}</Button>
        )}
      />
      <RmTabs />
      {!d ? <Loading /> : (
        <div className="grid gap-6 lg:grid-cols-5">
          <Panel className="lg:col-span-3" title={t("liveCaptions")}
            action={status === "live" ? <span className="flex items-center gap-1.5 text-xs font-semibold text-cue-scam"><Radio className="size-3.5 animate-pulse" />LIVE</span> : status === "ended" ? <span className="text-xs text-muted-foreground">{t("callEnded")}</span> : null}>
            <div ref={scroller} className="h-[460px] space-y-3 overflow-y-auto pr-2">
              {d.captions.length === 0 && <p className="pt-20 text-center text-muted-foreground">{t("waitingCall")}</p>}
              {d.captions.map((c) => (
                <div key={c.id} className={cn("flex", c.speaker === "rm" ? "justify-end" : "justify-start")}>
                  <div className={cn("max-w-[85%] rounded-2xl px-4 py-2.5 text-sm animate-in fade-in slide-in-from-bottom-2", c.speaker === "rm" ? "bg-primary text-primary-foreground" : "bg-secondary")}>
                    <div className="mb-0.5 text-[10px] font-semibold uppercase opacity-60">{c.speaker === "rm" ? t("rmLabel") : t("customerLabel")} · {fmt(c.at)}</div>
                    {tr(c.text)}
                  </div>
                </div>
              ))}
            </div>
          </Panel>
          <Panel className="lg:col-span-2" title={t("cues")}>
            <div className="h-[460px] space-y-3 overflow-y-auto pr-2">
              {d.cues.length === 0 && <p className="pt-20 text-center text-sm text-muted-foreground">—</p>}
              {[...d.cues].reverse().map((c) => (
                <div key={c.id} className={cn("rounded-xl border-l-4 p-4 animate-in fade-in slide-in-from-right-4", cueStyle[c.kind].border, cueStyle[c.kind].bg)}>
                  <div className="flex items-center justify-between gap-2"><CueTag kind={c.kind} /><span className="text-xs text-muted-foreground">{fmt(c.at)}</span></div>
                  <div className={cn("mt-2 font-semibold", cueStyle[c.kind].text)}>{tr(c.title)}</div>
                  <div className="mt-1 text-sm text-foreground/80">{tr(c.detail)}</div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
