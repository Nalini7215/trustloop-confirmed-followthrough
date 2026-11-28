import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, RotateCcw, Presentation } from "lucide-react";
import { api, DEMO_MEETING_ID, getBackendRevision } from "@/lib/api";
import { BackendSettings } from "./BackendSettings";
import { useI18n } from "@/lib/i18n";
import { useApiSync } from "@/lib/use-api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path
        d="M9 16a7 7 0 1 1 7 7"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-accent"
      />
      <path
        d="M13 16l2.5 2.5L21 13"
        fill="none"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-primary-foreground"
      />
    </svg>
  );
}

function TopBar() {
  const { t, lang, setLang } = useI18n();
  useSyncExternalStore(api.onChange, getBackendRevision, () => 0);
  const links = [
    { to: "/customer", label: t("navCustomer") },
    { to: "/rm", label: t("navRm") },
    { to: "/insights", label: t("navInsights") },
    { to: "/pilots", label: t("navPilots") },
    { to: "/security", label: t("navSecurity") },
  ] as const;
  return (
    <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 sm:gap-4 sm:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <Logo />
          <div className="leading-tight">
            <div className="font-semibold text-primary">TrustLoop</div>
            <div className="text-[11px] text-muted-foreground">DemoBank TH · {t("appTagline")}</div>
          </div>
        </Link>
        <nav className="hidden flex-1 justify-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-primary"
              activeProps={{ className: "bg-secondary text-primary" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <BackendSettings />
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wider",
              api.mode === "MOCK"
                ? "bg-cue-compliance/15 text-cue-compliance"
                : "bg-cue-opportunity/15 text-cue-opportunity",
            )}
          >
            {api.mode}
          </span>
          <div className="flex rounded-xl border p-0.5 text-xs font-semibold">
            {(["th", "en"] as const).map((l) => (
              <Button
                variant="ghost"
                size="sm"
                key={l}
                onClick={() => setLang(l)}
                className={cn(
                  "rounded-lg px-2.5 py-1 uppercase",
                  lang === l ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
              >
                {l}
              </Button>
            ))}
          </div>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm text-muted-foreground"
            activeProps={{ className: "bg-secondary text-primary" }}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

const steps = [
  { n: 1, label: "Request", to: "/customer", view: "request" },
  { n: 2, label: "Brief", to: "/rm/brief" },
  { n: 3, label: "Live call", to: "/rm/live" },
  { n: 4, label: "Wrap-up", to: "/rm/wrapup" },
  { n: 5, label: "Summary", to: "/rm/summary" },
  { n: 6, label: "Customer app", to: "/customer", view: "confirm" },
  { n: 7, label: "Next day", to: "/rm" },
  { n: 8, label: "Insights", to: "/insights" },
  { n: 9, label: "Pilot", to: "/pilots" },
  { n: 10, label: "Security", to: "/security" },
] as const;

function PresenterBar() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);
  const [active, setActive] = useState<number | null>(null);

  const go = async (s: (typeof steps)[number]) => {
    setActive(s.n);
    await api.demoGoto(s.n);
    if (s.n === 3 && api.mode === "MOCK") await api.startCall(DEMO_MEETING_ID);
    if (s.to === "/customer")
      await navigate({ to: "/customer", search: { view: "view" in s ? s.view : "request" } });
    else await navigate({ to: s.to });
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/40 bg-primary text-primary-foreground shadow-card">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2">
        <Button
          variant="ghost"
          onClick={() => setOpen(!open)}
          className="flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold opacity-90 hover:opacity-100"
          aria-label="Toggle presenter bar"
        >
          <Presentation className="size-4" />
          {t("presenter")}
          {open ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
        </Button>
        {open && (
          <div className="flex flex-1 gap-1 overflow-x-auto">
            {steps.map((s) => (
              <Button
                variant="ghost"
                size="sm"
                key={s.n}
                onClick={() => void go(s)}
                className={cn(
                  "whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                  active === s.n
                    ? "bg-accent text-accent-foreground"
                    : "bg-primary-foreground/10 hover:bg-primary-foreground/20",
                )}
              >
                {s.n} {s.label}
              </Button>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setActive(null);
                void api.reset().then(() => navigate({ to: "/" }));
              }}
              className="ml-auto flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-primary-foreground/30 px-2.5 py-1.5 text-xs font-medium hover:bg-primary-foreground/10"
            >
              <RotateCcw className="size-3.5" />
              {t("resetDemo")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  useApiSync();
  return (
    <div className="min-h-screen pb-20">
      <TopBar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
      <PresenterBar />
    </div>
  );
}
