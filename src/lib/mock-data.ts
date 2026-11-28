import type {
  Brief, Caption, CallEvent, Cue, Customer, Insights, Meeting, Pilot,
  Recommendation, SecurityData, Summary, Task,
} from "./api";

export interface Seed {
  customers: Customer[];
  meetings: Meeting[];
  brief: Brief;
  captions: Caption[];
  cues: Cue[];
  summary: Summary;
  recommendations: Recommendation[];
  tasks: Task[];
  insights: Insights;
  pilots: Pilot[];
  security: SecurityData;
}

export const seed: Seed = {
  customers: [
    {
      id: "c-001",
      name: { th: "คุณสมชาย ใจดี", en: "Khun Somchai Jaidee" },
      initials: "SJ",
      segment: { th: "เจ้าของธุรกิจ SME · ส่งออกผลไม้", en: "SME owner · Fruit exporter" },
      products: [
        { th: "บัญชีกระแสรายวัน", en: "Current account" },
        { th: "สินเชื่อ OD 2 ล้านบาท", en: "OD line THB 2M" },
        { th: "กองทุนตราสารหนี้", en: "Fixed-income fund" },
      ],
      riskProfile: { th: "ความเสี่ยงปานกลาง (ระดับ 3)", en: "Moderate risk (level 3)" },
      since: 2014,
      aum: "฿8.4M",
    },
  ],
  meetings: [
    {
      id: "m-1001",
      customerId: "c-001",
      rmName: { th: "คุณนภา ศรีสุข", en: "Khun Napa Srisuk" },
      topic: { th: "ขยายวงเงินหมุนเวียนเพื่อส่งออก", en: "Working-capital increase for exports" },
      slot: { th: "พรุ่งนี้ 10:00 น.", en: "Tomorrow 10:00" },
      channel: { th: "วิดีโอคอลในแอป", en: "In-app video call" },
      status: "requested",
    },
    {
      id: "m-0998",
      customerId: "c-001",
      rmName: { th: "คุณนภา ศรีสุข", en: "Khun Napa Srisuk" },
      topic: { th: "ทบทวนพอร์ตรายไตรมาส", en: "Quarterly portfolio review" },
      slot: { th: "12 ต.ค.", en: "12 Oct" },
      channel: { th: "สาขาสีลม", en: "Silom branch" },
      status: "ended",
    },
  ],
  brief: {
    meetingId: "m-1001",
    highlights: [
      { th: "ยอดส่งออกไตรมาสล่าสุดเพิ่มขึ้น 32%", en: "Export volume up 32% last quarter" },
      { th: "ใช้วงเงิน OD เฉลี่ย 91% ใน 60 วัน", en: "OD utilisation averaged 91% over 60 days" },
      { th: "รับเงินโอนเป็น USD จากจีนและญี่ปุ่น", en: "Receives USD inflows from China and Japan" },
    ],
    recentEvents: [
      { th: "ร้องเรียนค่าธรรมเนียมโอนต่างประเทศ (ก.ย.)", en: "Complained about FX transfer fees (Sep)" },
      { th: "เปลี่ยนเบอร์โทรศัพท์เมื่อ 5 วันก่อน", en: "Changed phone number 5 days ago" },
    ],
    talkingPoints: [
      { th: "ถามแผนการขยายตลาดส่งออก", en: "Ask about export expansion plans" },
      { th: "อธิบายโครงสร้างค่าธรรมเนียม FX ใหม่", en: "Explain the new FX fee structure" },
      { th: "ยืนยันวัตถุประสงค์ของวงเงินเพิ่ม", en: "Confirm purpose of the extra credit line" },
    ],
    compliance: [
      { th: "ห้ามรับประกันผลตอบแทนการลงทุน", en: "Never guarantee investment returns" },
      { th: "ต้องทำแบบประเมินความเสี่ยงก่อนเสนอกองทุน", en: "Suitability test required before fund offers" },
    ],
  },
  captions: [],
  cues: [],
  summary: {
    meetingId: "m-1001",
    status: "draft",
    discussed: [
      { id: "d1", text: { th: "ลูกค้าต้องการเพิ่มวงเงินหมุนเวียน 3 ล้านบาท สำหรับฤดูทุเรียน", en: "Customer needs THB 3M more working capital for durian season" } },
      { id: "d2", text: { th: "ลูกค้ากังวลค่าธรรมเนียมรับเงินโอน USD", en: "Customer is concerned about USD inward-transfer fees" } },
      { id: "d3", text: { th: "ลูกค้าได้รับ SMS อ้างเป็นธนาคารให้โอนเงินไป 'บัญชีปลอดภัย' — RM แนะนำไม่ให้โอน", en: "Customer received an SMS posing as the bank asking for a 'safe account' transfer — RM advised not to transfer" } },
      { id: "d4", blocked: true, text: { th: "กองทุนนี้ได้ผลตอบแทน 8% แน่นอน", en: "This fund will surely return 8%" }, blockReason: { th: "ถูกบล็อก: คำรับประกันผลตอบแทน (กฎ C-12)", en: "Blocked: guaranteed-return claim (rule C-12)" } },
    ],
    actions: [
      { id: "a1", text: { th: "RM ส่งเอกสารขอเพิ่มวงเงินภายในวันศุกร์", en: "RM sends credit-increase documents by Friday" } },
      { id: "a2", text: { th: "ลูกค้าส่งงบการเงินปี 2025", en: "Customer sends 2025 financial statements" } },
      { id: "a3", text: { th: "นัดผู้เชี่ยวชาญ Trade Finance คุยเรื่อง FX hedging", en: "Book a Trade Finance specialist for FX hedging" } },
      { id: "a4", blocked: true, text: { th: "บันทึกเลขบัตรประชาชน 1-1037-xxxxx-xx-x", en: "Record national ID 1-1037-xxxxx-xx-x" }, blockReason: { th: "ถูกบล็อก: ข้อมูลส่วนบุคคล (PDPA)", en: "Blocked: personal data (PDPA)" } },
    ],
  },
  recommendations: [
    { id: "r1", product: { th: "สินเชื่อ Trade Finance วงเงินหมุนเวียน", en: "Trade Finance revolving line" }, rule: { th: "กฎ NBP-04: ใช้ OD > 85% ติดต่อกัน 60 วัน + รายได้ส่งออก", en: "Rule NBP-04: OD use > 85% for 60 days + export income" }, reason: { th: "รองรับฤดูกาลส่งออกโดยไม่ใช้ OD ดอกเบี้ยสูง", en: "Funds export season without high-rate OD" }, score: 92, status: "suggested" },
    { id: "r2", product: { th: "บัญชีเงินฝากสกุลเงินต่างประเทศ (USD)", en: "USD foreign-currency deposit account" }, rule: { th: "กฎ NBP-11: รับเงินโอน USD ≥ 3 ครั้ง/เดือน", en: "Rule NBP-11: ≥ 3 USD inflows per month" }, reason: { th: "ลดค่าแลกเปลี่ยนและค่าธรรมเนียมที่ลูกค้าบ่น", en: "Cuts the FX fees the customer complained about" }, score: 87, status: "suggested" },
    { id: "r3", product: { th: "สัญญา FX Forward", en: "FX Forward contract" }, rule: { th: "กฎ NBP-15: รายได้ต่างประเทศ > 40% + ความเสี่ยงระดับ ≥ 3", en: "Rule NBP-15: foreign revenue > 40% + risk level ≥ 3" }, reason: { th: "ป้องกันความเสี่ยงค่าเงินบาทแข็ง", en: "Hedges against baht appreciation" }, score: 74, status: "suggested" },
  ],
  tasks: [
    { id: "t1", due: { th: "วันนี้", en: "Today" }, text: { th: "ส่งเอกสารขอเพิ่มวงเงินให้คุณสมชาย", en: "Send credit-increase documents to Khun Somchai" }, done: false },
    { id: "t2", due: { th: "วันนี้", en: "Today" }, text: { th: "แจ้งทีม Fraud เรื่อง SMS หลอกลวง", en: "Report the scam SMS to the Fraud team" }, done: true },
    { id: "t3", due: { th: "พฤหัสฯ", en: "Thu" }, text: { th: "นัดผู้เชี่ยวชาญ Trade Finance", en: "Book Trade Finance specialist" }, done: false },
  ],
  insights: {
    kpis: [
      { label: { th: "การสนทนาที่วิเคราะห์", en: "Conversations analysed" }, value: "4,812", delta: "+12%" },
      { label: { th: "ลูกค้ายืนยันสรุป", en: "Summaries confirmed by customer" }, value: "93%", delta: "+4pt" },
      { label: { th: "สกัดกั้นการหลอกลวง", en: "Scam attempts intercepted" }, value: "61", delta: "+9" },
      { label: { th: "ข้อความถูกบล็อกโดยกฎ", en: "Statements blocked by rules" }, value: "138", delta: "-21%" },
    ],
    painPoints: [
      { theme: { th: "ค่าธรรมเนียมโอนต่างประเทศ", en: "FX transfer fees" }, count: 412, change: 18 },
      { theme: { th: "อนุมัติสินเชื่อช้า", en: "Slow loan approval" }, count: 356, change: 7 },
      { theme: { th: "SMS/สายหลอกลวง", en: "Scam SMS / calls" }, count: 298, change: 34 },
      { theme: { th: "แอปเข้าสู่ระบบยาก", en: "App login friction" }, count: 221, change: -12 },
      { theme: { th: "เอกสารซ้ำซ้อน", en: "Repeated paperwork" }, count: 187, change: -3 },
    ],
    trend: [
      { week: "W40", raised: 210, resolved: 150 },
      { week: "W41", raised: 240, resolved: 180 },
      { week: "W42", raised: 228, resolved: 205 },
      { week: "W43", raised: 265, resolved: 230 },
      { week: "W44", raised: 251, resolved: 244 },
      { week: "W45", raised: 270, resolved: 262 },
    ],
    cueMix: [
      { kind: "opportunity", value: 46 },
      { kind: "compliance", value: 22 },
      { kind: "tone", value: 19 },
      { kind: "scam", value: 13 },
    ],
  },
  pilots: [
    { id: "p1", name: { th: "บัญชี USD ไร้ค่าธรรมเนียมสำหรับผู้ส่งออก", en: "Zero-fee USD account for exporters" }, description: { th: "ตอบโจทย์ pain point อันดับ 1 จากการสนทนาของ RM", en: "Built from the #1 pain point across RM conversations" }, enrolled: 38, capacity: 50, status: "recruiting", joined: false, satisfaction: 4.6 },
    { id: "p2", name: { th: "อนุมัติสินเชื่อ SME ภายใน 48 ชม.", en: "48-hour SME credit decision" }, description: { th: "ทดลองกับลูกค้า 3 สาขา", en: "Trial across 3 branches" }, enrolled: 120, capacity: 120, status: "running", joined: false, satisfaction: 4.3 },
    { id: "p3", name: { th: "แจ้งเตือนสแกมแบบเรียลไทม์", en: "Real-time scam alerts" }, description: { th: "แจ้งเตือนในแอปเมื่อตรวจพบรูปแบบหลอกลวง", en: "In-app alert when scam patterns are detected" }, enrolled: 500, capacity: 500, status: "closed", joined: false, satisfaction: 4.8 },
  ],
  security: {
    controls: [
      { id: "s1", name: { th: "ข้อมูลอยู่ในประเทศไทย", en: "Data stays in Thailand" }, status: "pass", detail: { th: "ประมวลผลในศูนย์ข้อมูลกรุงเทพฯ", en: "Processed in Bangkok data centre" } },
      { id: "s2", name: { th: "ปกปิดข้อมูลส่วนบุคคล (PDPA)", en: "PII redaction (PDPA)" }, status: "pass", detail: { th: "เลขบัตร, เลขบัญชี ถูกปิดก่อนเข้าโมเดล", en: "ID and account numbers masked before the model" } },
      { id: "s3", name: { th: "มนุษย์อนุมัติก่อนส่งลูกค้า", en: "Human approval before customer sees it" }, status: "pass", detail: { th: "RM อนุมัติ 100% ของสรุป", en: "RM approves 100% of summaries" } },
      { id: "s4", name: { th: "คำแนะนำสินค้ามาจากกฎเท่านั้น", en: "Product suggestions come from rules only" }, status: "pass", detail: { th: "AI ไม่สร้างข้อเสนอเอง", en: "AI never invents offers" } },
      { id: "s5", name: { th: "ทบทวนกฎ Compliance", en: "Compliance rule review" }, status: "warn", detail: { th: "กฎ C-12 ครบกำหนดทบทวนใน 5 วัน", en: "Rule C-12 due for review in 5 days" } },
    ],
    events: [
      { id: "e1", at: "10:14:22", kind: "blocked", text: { th: "\"ได้ผลตอบแทน 8% แน่นอน\"", en: "\"Surely returns 8%\"" }, rule: { th: "C-12 คำรับประกันผลตอบแทน", en: "C-12 Guaranteed return" } },
      { id: "e2", at: "10:12:05", kind: "redacted", text: { th: "เลขบัตรประชาชน 1-1037-•••••", en: "National ID 1-1037-•••••" }, rule: { th: "PDPA-01 ข้อมูลส่วนบุคคล", en: "PDPA-01 Personal data" } },
      { id: "e3", at: "10:09:41", kind: "allowed", text: { th: "สรุปการประชุมส่งให้ RM ตรวจ", en: "Summary sent to RM for review" }, rule: { th: "HITL-02 มนุษย์ตรวจสอบ", en: "HITL-02 Human in the loop" } },
      { id: "e4", at: "09:58:13", kind: "blocked", text: { th: "คำขอให้ AI ส่งข้อความหาลูกค้าโดยตรง", en: "Request for AI to message customer directly" }, rule: { th: "HITL-01 ห้ามส่งอัตโนมัติ", en: "HITL-01 No auto-send" } },
    ],
    model: {
      name: "Typhoon-class Thai LLM (private deployment)",
      region: { th: "กรุงเทพฯ, ประเทศไทย", en: "Bangkok, Thailand" },
      retention: { th: "เสียงลบภายใน 24 ชม., ข้อความ 7 ปี", en: "Audio deleted in 24h, text kept 7 years" },
      humanApproval: { th: "บังคับทุกสรุป", en: "Required on every summary" },
    },
  },
};

const cap = (id: string, at: number, speaker: "rm" | "customer", th: string, en: string): CallEvent => ({
  type: "caption",
  caption: { id, at, speaker, text: { th, en } },
});
const cue = (id: string, at: number, kind: Cue["kind"], tTh: string, tEn: string, dTh: string, dEn: string): CallEvent => ({
  type: "cue",
  cue: { id, at, kind, title: { th: tTh, en: tEn }, detail: { th: dTh, en: dEn } },
});

export const callScript: { wait: number; event: CallEvent }[] = [
  { wait: 900, event: cap("k1", 2, "rm", "สวัสดีค่ะคุณสมชาย วันนี้อยากคุยเรื่องวงเงินใช่ไหมคะ", "Hello Khun Somchai, you'd like to talk about your credit line today?") },
  { wait: 2200, event: cap("k2", 7, "customer", "ครับ ฤดูทุเรียนปีนี้ออเดอร์จากจีนเยอะมาก ต้องการเงินหมุนเพิ่มอีกสามล้าน", "Yes, durian orders from China are huge this season. I need three million more working capital.") },
  { wait: 1800, event: cue("q1", 9, "opportunity", "โอกาส: Trade Finance", "Opportunity: Trade Finance", "ใช้ OD > 85% และรายได้ส่งออกเพิ่ม — ตรงกฎ NBP-04", "OD use > 85% and rising exports — matches rule NBP-04") },
  { wait: 2200, event: cap("k3", 15, "customer", "แต่ค่าธรรมเนียมรับเงินดอลลาร์แพงมาก ผมไม่ค่อยเข้าใจว่าคิดยังไง", "But the fees on USD transfers are expensive, and I don't really understand how they're charged.") },
  { wait: 1600, event: cue("q2", 17, "tone", "ลูกค้าสับสนเรื่องค่าธรรมเนียม", "Customer confused about fees", "อธิบายทีละขั้น และเสนอส่งตารางค่าธรรมเนียมในแอป", "Explain step by step and offer the fee table in the app") },
  { wait: 2200, event: cap("k4", 23, "rm", "เข้าใจค่ะ ถ้าเปิดบัญชี USD จะไม่ต้องแลกเงินทุกครั้งที่รับโอนนะคะ", "I understand. With a USD account you won't need to convert on every inflow.") },
  { wait: 2200, event: cap("k5", 29, "customer", "อีกเรื่องครับ เมื่อวานมี SMS จากธนาคารบอกให้โอนเงินไปบัญชีปลอดภัย", "One more thing — yesterday an SMS from the bank told me to move money to a safe account.") },
  { wait: 1400, event: cue("q3", 31, "scam", "เตือน: รูปแบบสแกม 'บัญชีปลอดภัย'", "Alert: 'safe account' scam pattern", "ธนาคารไม่เคยขอให้โอนเงิน แนะนำไม่ให้โอน และแจ้งทีม Fraud", "The bank never asks for transfers. Advise not to transfer and flag to Fraud") },
  { wait: 2200, event: cap("k6", 37, "rm", "ห้ามโอนเด็ดขาดนะคะ ธนาคารไม่เคยส่ง SMS แบบนั้น ดิฉันจะแจ้งทีมป้องกันการทุจริตให้ค่ะ", "Please don't transfer. The bank never sends that SMS. I'll report it to our fraud team.") },
  { wait: 2200, event: cap("k7", 43, "rm", "ส่วนกองทุนตราสารหนี้ตัวใหม่ ได้ผลตอบแทน 8% แน่นอนค่ะ", "And the new bond fund will surely return 8%.") },
  { wait: 1200, event: cue("q4", 45, "compliance", "Compliance: ห้ามรับประกันผลตอบแทน", "Compliance: no guaranteed returns", "แก้ไขคำพูดทันที: ผลตอบแทนในอดีตไม่ได้รับประกันอนาคต (กฎ C-12)", "Correct now: past returns don't guarantee future results (rule C-12)") },
  { wait: 2200, event: cap("k8", 50, "rm", "ขออภัยค่ะ ขอแก้ไข ผลตอบแทนไม่ได้รับประกันนะคะ ขึ้นอยู่กับตลาด", "Sorry, let me correct that — returns are not guaranteed and depend on the market.") },
  { wait: 2200, event: cap("k9", 56, "customer", "โอเคครับ งั้นส่งเอกสารเพิ่มวงเงินมาได้เลย", "OK, please send me the credit-increase documents.") },
  { wait: 2000, event: cap("k10", 61, "rm", "ได้ค่ะ จะส่งภายในวันศุกร์ และจะส่งสรุปการคุยให้ยืนยันในแอปนะคะ", "Sure, by Friday — and I'll send a summary for you to confirm in the app.") },
  { wait: 2500, event: { type: "ended" } },
];
