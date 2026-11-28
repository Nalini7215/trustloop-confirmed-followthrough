import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Captions, CheckCheck, Lightbulb, BarChart3, FlaskConical, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "RM call copilot for Thai banks — TrustLoop" }, { name: "description", content: "Live captions and cues, customer-confirmed summaries, rule-driven recommendations and a security console." }, { property: "og:title", content: "RM call copilot for Thai banks — TrustLoop" }, { property: "og:description", content: "Live captions and cues, customer-confirmed summaries, rule-driven recommendations and a security console." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Index,
});

const features = [
  { icon: Captions, en: "Live captions & cues", th: "คำบรรยายสดและสัญญาณ" },
  { icon: CheckCheck, en: "Customer-confirmed summaries", th: "สรุปที่ลูกค้ายืนยัน" },
  { icon: Lightbulb, en: "Rule-driven next-best product", th: "สินค้าแนะนำตามกฎ" },
  { icon: BarChart3, en: "Pain-point insights", th: "อินไซต์ปัญหาลูกค้า" },
  { icon: FlaskConical, en: "Early-access pilots", th: "โครงการทดลอง" },
  { icon: ShieldCheck, en: "Controlled, auditable AI", th: "AI ที่ควบคุมและตรวจสอบได้" },
];

function Index() {
  const { lang } = useI18n();
  return (
    <div className="space-y-8">
      <section className="bg-hero overflow-hidden rounded-3xl p-8 text-primary-foreground shadow-card sm:p-12">
        <p className="text-sm font-medium text-accent">DemoBank TH × TrustLoop</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight sm:text-5xl">
          {lang === "th" ? "ทุกบทสนทนาของ RM กลายเป็นการกระทำที่ไว้ใจได้" : "Every RM conversation, turned into trusted action."}
        </h1>
        <p className="mt-4 max-w-2xl opacity-80">
          {lang === "th"
            ? "ช่วย RM ระหว่างสาย สรุปที่ลูกค้ายืนยันในแอป และ AI ที่อยู่ภายใต้การควบคุมเสมอ"
            : "Copilot cues during the call, a summary the customer confirms in the bank app, and AI that stays under control."}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/customer" search={{ view: "request" }} className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 font-semibold text-accent-foreground">
            {lang === "th" ? "เริ่มเดโม" : "Start the demo"} <ArrowRight className="size-4" />
          </Link>
          <Link to="/rm" className="inline-flex items-center gap-2 rounded-xl border border-primary-foreground/30 px-5 py-3 font-semibold">
            {lang === "th" ? "เปิดคอนโซล RM" : "Open RM console"}
          </Link>
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div key={f.en} className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-card">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
              <f.icon className="size-5" />
            </span>
            <span className="font-medium text-primary">{f[lang]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
