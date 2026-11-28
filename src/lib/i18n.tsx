import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { L, Lang } from "./api";

const dict = {
  appTagline: { en: "RM call copilot", th: "ผู้ช่วย RM ระหว่างสนทนา" },
  navCustomer: { en: "Customer App", th: "แอปลูกค้า" },
  navRm: { en: "RM Console", th: "คอนโซล RM" },
  navInsights: { en: "Insights", th: "อินไซต์" },
  navPilots: { en: "Pilots", th: "โครงการทดลอง" },
  navSecurity: { en: "Security", th: "ความปลอดภัย" },
  presenter: { en: "Presenter", th: "ผู้นำเสนอ" },
  resetDemo: { en: "Reset demo", th: "รีเซ็ตเดโม" },
  loading: { en: "Loading…", th: "กำลังโหลด…" },
  // customer
  requestTitle: { en: "Talk to your relationship manager", th: "นัดคุยกับผู้ดูแลความสัมพันธ์" },
  requestSub: { en: "Pick a topic and time. Your RM prepares before the call.", th: "เลือกหัวข้อและเวลา RM จะเตรียมข้อมูลก่อนคุย" },
  topic: { en: "Topic", th: "หัวข้อ" },
  timeSlot: { en: "Preferred time", th: "เวลาที่สะดวก" },
  sendRequest: { en: "Request meeting", th: "ส่งคำขอนัดหมาย" },
  requestSent: { en: "Meeting booked", th: "นัดหมายสำเร็จ" },
  confirmTitle: { en: "Please confirm your meeting summary", th: "กรุณายืนยันสรุปการประชุม" },
  confirmSub: { en: "Approved by your RM. Tell us if anything is wrong.", th: "RM อนุมัติแล้ว แจ้งเราหากมีข้อมูลไม่ถูกต้อง" },
  confirmBtn: { en: "Confirm, this is correct", th: "ยืนยัน ถูกต้อง" },
  disputeBtn: { en: "Something is wrong", th: "มีข้อมูลไม่ถูกต้อง" },
  disputeNote: { en: "What should be corrected?", th: "ต้องแก้ไขอะไร" },
  sendCorrection: { en: "Send correction", th: "ส่งคำแก้ไข" },
  confirmed: { en: "Thank you — summary confirmed", th: "ขอบคุณ — ยืนยันสรุปแล้ว" },
  disputed: { en: "Correction sent to your RM", th: "ส่งคำแก้ไขถึง RM แล้ว" },
  noSummaryYet: { en: "No summary waiting for you yet.", th: "ยังไม่มีสรุปที่รอการยืนยัน" },
  yourRm: { en: "Your RM", th: "RM ของคุณ" },
  // rm
  todayAgenda: { en: "Today's follow-ups", th: "งานติดตามวันนี้" },
  nextBest: { en: "Next-best products", th: "สินค้าที่แนะนำ" },
  ruleDriven: { en: "Rule-driven, never AI-invented", th: "มาจากกฎ ไม่ใช่ AI คิดเอง" },
  accept: { en: "Offer", th: "เสนอ" },
  dismiss: { en: "Dismiss", th: "ข้าม" },
  accepted: { en: "Offered", th: "เสนอแล้ว" },
  dismissed: { en: "Dismissed", th: "ข้ามแล้ว" },
  meetings: { en: "Meetings", th: "การนัดหมาย" },
  customerConfirmedBadge: { en: "Customer confirmed", th: "ลูกค้ายืนยันแล้ว" },
  noTasks: { en: "No follow-ups yet — they appear after the customer confirms.", th: "ยังไม่มีงาน — จะแสดงหลังลูกค้ายืนยันสรุป" },
  briefTitle: { en: "Pre-call brief", th: "สรุปก่อนสนทนา" },
  highlights: { en: "Highlights", th: "ไฮไลต์" },
  recentEvents: { en: "Recent events", th: "เหตุการณ์ล่าสุด" },
  talkingPoints: { en: "Talking points", th: "ประเด็นที่ควรคุย" },
  compliance: { en: "Compliance reminders", th: "ข้อควรระวัง" },
  startCall: { en: "Start call", th: "เริ่มสนทนา" },
  endCall: { en: "End call", th: "จบการสนทนา" },
  liveCaptions: { en: "Live captions", th: "คำบรรยายสด" },
  cues: { en: "Live cues", th: "สัญญาณแนะนำ" },
  waitingCall: { en: "Call not started yet.", th: "ยังไม่เริ่มการสนทนา" },
  callEnded: { en: "Call ended", th: "จบการสนทนาแล้ว" },
  rmLabel: { en: "RM", th: "RM" },
  customerLabel: { en: "Customer", th: "ลูกค้า" },
  wrapupTitle: { en: "Wrap-up", th: "สรุปหลังสนทนา" },
  wrapupSub: { en: "Cues captured during the call and what the AI drafted.", th: "สัญญาณที่จับได้และร่างจาก AI" },
  goSummary: { en: "Review summary", th: "ตรวจสรุป" },
  summaryTitle: { en: "Meeting summary", th: "สรุปการประชุม" },
  discussed: { en: "What we discussed", th: "สิ่งที่คุยกัน" },
  actions: { en: "Agreed actions", th: "สิ่งที่ตกลงทำ" },
  approve: { en: "Approve & send to customer", th: "อนุมัติและส่งให้ลูกค้า" },
  edit: { en: "Edit", th: "แก้ไข" },
  save: { en: "Save", th: "บันทึก" },
  blockedNote: { en: "Blocked items never reach the customer.", th: "รายการที่ถูกบล็อกจะไม่ถึงลูกค้า" },
  stDraft: { en: "Draft — awaiting RM", th: "ร่าง — รอ RM" },
  stApproved: { en: "Sent — awaiting customer", th: "ส่งแล้ว — รอลูกค้า" },
  stConfirmed: { en: "Confirmed by customer", th: "ลูกค้ายืนยันแล้ว" },
  stDisputed: { en: "Customer requested correction", th: "ลูกค้าขอแก้ไข" },
  customerNote: { en: "Customer note", th: "หมายเหตุลูกค้า" },
  // insights
  insightsTitle: { en: "Customer pain points across all RMs", th: "ปัญหาของลูกค้าจาก RM ทั้งหมด" },
  painPoints: { en: "Top pain points", th: "ปัญหาหลัก" },
  trend: { en: "Raised vs resolved", th: "แจ้ง vs แก้ไข" },
  cueMix: { en: "Cue mix", th: "สัดส่วนสัญญาณ" },
  raised: { en: "Raised", th: "แจ้ง" },
  resolved: { en: "Resolved", th: "แก้ไข" },
  mentions: { en: "mentions", th: "ครั้ง" },
  // pilots
  pilotsTitle: { en: "Early-access product pilots", th: "โครงการทดลองสินค้าใหม่" },
  pilotsSub: { en: "Products shaped by what customers told their RMs.", th: "สินค้าที่ออกแบบจากเสียงลูกค้า" },
  join: { en: "Invite customer", th: "เชิญลูกค้าเข้าร่วม" },
  joined: { en: "Invited", th: "เชิญแล้ว" },
  full: { en: "Full", th: "เต็มแล้ว" },
  recruiting: { en: "Recruiting", th: "รับสมัคร" },
  running: { en: "Running", th: "กำลังทดลอง" },
  closed: { en: "Closed", th: "ปิดแล้ว" },
  enrolled: { en: "enrolled", th: "เข้าร่วม" },
  satisfaction: { en: "Satisfaction", th: "ความพึงพอใจ" },
  // security
  securityTitle: { en: "Security console", th: "คอนโซลความปลอดภัย" },
  securitySub: { en: "Proof the AI is controlled.", th: "หลักฐานว่า AI อยู่ภายใต้การควบคุม" },
  controls: { en: "Controls", th: "การควบคุม" },
  guardEvents: { en: "Guardrail log", th: "บันทึกการป้องกัน" },
  model: { en: "Model", th: "โมเดล" },
  region: { en: "Region", th: "ที่ตั้ง" },
  retention: { en: "Retention", th: "การเก็บข้อมูล" },
  humanApproval: { en: "Human approval", th: "มนุษย์อนุมัติ" },
  blocked: { en: "Blocked", th: "บล็อก" },
  redacted: { en: "Redacted", th: "ปกปิด" },
  allowed: { en: "Allowed", th: "อนุญาต" },
  cue_opportunity: { en: "Opportunity", th: "โอกาส" },
  cue_scam: { en: "Scam", th: "สแกม" },
  cue_compliance: { en: "Compliance", th: "Compliance" },
  cue_tone: { en: "Tone", th: "น้ำเสียง" },
} satisfies Record<string, L>;

export type DictKey = keyof typeof dict;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("tl-lang");
    if (saved === "th" || saved === "en") setLangState(saved);
  }, []);
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("tl-lang", l);
  };
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const { lang, setLang } = useContext(Ctx);
  const t = (k: DictKey) => dict[k][lang];
  const tr = (l: L) => l[lang];
  return { lang, setLang, t, tr };
}
