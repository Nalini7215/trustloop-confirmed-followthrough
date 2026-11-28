/**
 * TrustLoop data layer. One interface for every screen.
 * VITE_API_BASE_URL set  -> REST + WebSocket adapter (LIVE)
 * otherwise              -> in-memory mock adapter with timed call events (MOCK)
 */
import { seed, callScript, type Seed } from "./mock-data";

export type Lang = "th" | "en";
export type L = { th: string; en: string };
export type CueKind = "opportunity" | "scam" | "compliance" | "tone";
export type MeetingStatus = "requested" | "scheduled" | "live" | "ended";

export interface Customer {
  id: string;
  name: L;
  initials: string;
  segment: L;
  products: L[];
  riskProfile: L;
  since: number;
  aum: string;
}
export interface Meeting {
  id: string;
  customerId: string;
  rmName: L;
  topic: L;
  slot: L;
  channel: L;
  status: MeetingStatus;
}
export interface Brief {
  meetingId: string;
  highlights: L[];
  recentEvents: L[];
  talkingPoints: L[];
  compliance: L[];
}
export interface Caption {
  id: string;
  at: number;
  speaker: "rm" | "customer";
  text: L;
}
export interface Cue {
  id: string;
  at: number;
  kind: CueKind;
  title: L;
  detail: L;
}
export type CallEvent =
  | { type: "caption"; caption: Caption }
  | { type: "cue"; cue: Cue }
  | { type: "ended" };
export interface SummaryItem {
  id: string;
  text: L;
  blocked?: boolean;
  blockReason?: L;
}
export type SummaryStatus = "draft" | "rm_approved" | "customer_confirmed" | "customer_disputed";
export interface Summary {
  meetingId: string;
  status: SummaryStatus;
  discussed: SummaryItem[];
  actions: SummaryItem[];
  customerNote?: string;
}
export interface Recommendation {
  id: string;
  product: L;
  rule: L;
  reason: L;
  score: number;
  status: "suggested" | "accepted" | "dismissed";
}
export interface Task {
  id: string;
  due: L;
  text: L;
  done: boolean;
}
export interface Insights {
  kpis: { label: L; value: string; delta: string }[];
  painPoints: { theme: L; count: number; change: number }[];
  trend: { week: string; raised: number; resolved: number }[];
  cueMix: { kind: CueKind; value: number }[];
}
export interface Pilot {
  id: string;
  name: L;
  description: L;
  enrolled: number;
  capacity: number;
  status: "recruiting" | "running" | "closed";
  joined: boolean;
  satisfaction: number;
}
export interface SecurityData {
  controls: { id: string; name: L; status: "pass" | "warn"; detail: L }[];
  events: { id: string; at: string; kind: "blocked" | "redacted" | "allowed"; text: L; rule: L }[];
  model: { name: string; region: L; retention: L; humanApproval: L };
}
export interface CallState {
  meeting: Meeting;
  captions: Caption[];
  cues: Cue[];
}

export interface TrustLoopApi {
  mode: "MOCK" | "LIVE";
  getCustomer(id: string): Promise<Customer>;
  listMeetings(): Promise<Meeting[]>;
  getMeeting(id: string): Promise<Meeting>;
  requestMeeting(input: { customerId: string; topic: string; slot: string }): Promise<Meeting>;
  getBrief(meetingId: string): Promise<Brief>;
  getCallState(meetingId: string): Promise<CallState>;
  startCall(meetingId: string): Promise<void>;
  endCall(meetingId: string): Promise<void>;
  subscribeCall(meetingId: string, onEvent: (e: CallEvent) => void): () => void;
  getSummary(meetingId: string): Promise<Summary>;
  updateSummaryItem(meetingId: string, itemId: string, text: string): Promise<Summary>;
  approveSummary(meetingId: string): Promise<Summary>;
  confirmSummary(meetingId: string, confirmed: boolean, note?: string): Promise<Summary>;
  getRecommendations(customerId: string): Promise<Recommendation[]>;
  setRecommendation(id: string, status: Recommendation["status"]): Promise<void>;
  getTasks(): Promise<Task[]>;
  toggleTask(id: string): Promise<void>;
  getInsights(): Promise<Insights>;
  listPilots(): Promise<Pilot[]>;
  joinPilot(id: string): Promise<void>;
  getSecurity(): Promise<SecurityData>;
  demoGoto(step: number): Promise<void>;
  reset(): Promise<void>;
  onChange(cb: () => void): () => void;
}

export const DEMO_CUSTOMER_ID = "c-001";
export const DEMO_MEETING_ID = "m-1001";

/* ---------------- change bus ---------------- */
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const onChange = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};

/* ---------------- mock adapter ---------------- */
function createMockApi(): TrustLoopApi {
  let s: Seed = structuredClone(seed);
  let playIndex = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  const callSubs = new Set<(e: CallEvent) => void>();
  const delay = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(structuredClone(v)), 120));
  const meeting = (id: string) => {
    const m = s.meetings.find((x) => x.id === id);
    if (!m) throw new Error("Meeting not found");
    return m;
  };
  const stopPlayback = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
  const applyEvent = (e: CallEvent) => {
    if (e.type === "caption") s.captions.push(e.caption);
    if (e.type === "cue") s.cues.push(e.cue);
    if (e.type === "ended") meeting(DEMO_MEETING_ID).status = "ended";
  };
  const playNext = () => {
    const step = callScript[playIndex];
    if (!step || meeting(DEMO_MEETING_ID).status !== "live") return;
    timer = setTimeout(() => {
      applyEvent(step.event);
      playIndex++;
      callSubs.forEach((cb) => cb(step.event));
      if (step.event.type === "ended") emit();
      playNext();
    }, step.wait);
  };
  const fastForwardCall = () => {
    stopPlayback();
    while (playIndex < callScript.length) {
      const step = callScript[playIndex];
      if (step) applyEvent(step.event);
      playIndex++;
    }
    meeting(DEMO_MEETING_ID).status = "ended";
  };
  const doReset = () => {
    stopPlayback();
    s = structuredClone(seed);
    playIndex = 0;
  };

  return {
    mode: "MOCK",
    getCustomer: async (id) => {
      const c = s.customers.find((x) => x.id === id);
      if (!c) throw new Error("Customer not found");
      return delay(c);
    },
    listMeetings: async () => delay(s.meetings),
    getMeeting: async (id) => delay(meeting(id)),
    requestMeeting: async ({ topic, slot }) => {
      const m = meeting(DEMO_MEETING_ID);
      m.topic = { th: topic, en: topic };
      m.slot = { th: slot, en: slot };
      m.status = "scheduled";
      emit();
      return delay(m);
    },
    getBrief: async () => delay(s.brief),
    getCallState: async (id) => delay({ meeting: meeting(id), captions: s.captions, cues: s.cues }),
    startCall: async (id) => {
      const m = meeting(id);
      if (m.status === "live") return;
      if (m.status === "ended") return;
      m.status = "live";
      emit();
      playNext();
    },
    endCall: async () => {
      fastForwardCall();
      callSubs.forEach((cb) => cb({ type: "ended" }));
      emit();
    },
    subscribeCall: (_id, cb) => {
      callSubs.add(cb);
      return () => {
        callSubs.delete(cb);
      };
    },
    getSummary: async () => delay(s.summary),
    updateSummaryItem: async (_m, itemId, text) => {
      const it = [...s.summary.discussed, ...s.summary.actions].find((x) => x.id === itemId);
      if (it) it.text = { th: text, en: text };
      emit();
      return delay(s.summary);
    },
    approveSummary: async () => {
      s.summary.status = "rm_approved";
      emit();
      return delay(s.summary);
    },
    confirmSummary: async (_m, ok, note) => {
      s.summary.status = ok ? "customer_confirmed" : "customer_disputed";
      if (note) s.summary.customerNote = note;
      emit();
      return delay(s.summary);
    },
    getRecommendations: async () => delay(s.recommendations),
    setRecommendation: async (id, status) => {
      const r = s.recommendations.find((x) => x.id === id);
      if (r) r.status = status;
      emit();
    },
    getTasks: async () => delay(s.summary.status === "customer_confirmed" ? s.tasks : []),
    toggleTask: async (id) => {
      const t = s.tasks.find((x) => x.id === id);
      if (t) t.done = !t.done;
      emit();
    },
    getInsights: async () => delay(s.insights),
    listPilots: async () => delay(s.pilots),
    joinPilot: async (id) => {
      const p = s.pilots.find((x) => x.id === id);
      if (p && !p.joined) {
        p.joined = true;
        p.enrolled++;
      }
      emit();
    },
    getSecurity: async () => delay(s.security),
    demoGoto: async (step) => {
      if (step <= 1) doReset();
      const m = meeting(DEMO_MEETING_ID);
      if (step === 2) {
        doReset();
        meeting(DEMO_MEETING_ID).status = "scheduled";
      }
      if (step === 3) {
        doReset();
        meeting(DEMO_MEETING_ID).status = "scheduled";
      }
      if (step >= 4) {
        if (m.status !== "ended") fastForwardCall();
      }
      if (step === 4 || step === 5) s.summary.status = "draft";
      if (step === 6) s.summary.status = "rm_approved";
      if (step >= 7 && s.summary.status !== "customer_confirmed") s.summary.status = "customer_confirmed";
      emit();
    },
    reset: async () => {
      doReset();
      emit();
    },
    onChange,
  };
}

/* ---------------- REST + WebSocket adapter ---------------- */
function createRestApi(base: string): TrustLoopApi {
  const root = base.replace(/\/$/, "");
  async function req<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${root}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
  }
  const post = async <T,>(path: string, body?: unknown) => {
    const r = await req<T>(path, { method: "POST", body: JSON.stringify(body ?? {}) });
    emit();
    return r;
  };
  return {
    mode: "LIVE",
    getCustomer: (id) => req(`/customers/${id}`),
    listMeetings: () => req(`/meetings`),
    getMeeting: (id) => req(`/meetings/${id}`),
    requestMeeting: (input) => post(`/meetings`, input),
    getBrief: (id) => req(`/meetings/${id}/brief`),
    getCallState: (id) => req(`/meetings/${id}/call`),
    startCall: (id) => post(`/meetings/${id}/call/start`),
    endCall: (id) => post(`/meetings/${id}/call/end`),
    subscribeCall: (id, cb) => {
      const ws = new WebSocket(`${root.replace(/^http/, "ws")}/ws/calls/${id}`);
      ws.onmessage = (m) => {
        try {
          cb(JSON.parse(String(m.data)) as CallEvent);
        } catch {
          /* ignore malformed frames */
        }
      };
      return () => ws.close();
    },
    getSummary: (id) => req(`/meetings/${id}/summary`),
    updateSummaryItem: (id, itemId, text) =>
      req<Summary>(`/meetings/${id}/summary/items/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({ text }),
      }).then((r) => (emit(), r)),
    approveSummary: (id) => post(`/meetings/${id}/summary/approve`),
    confirmSummary: (id, confirmed, note) => post(`/meetings/${id}/summary/confirm`, { confirmed, note }),
    getRecommendations: (cid) => req(`/customers/${cid}/recommendations`),
    setRecommendation: (id, status) => post(`/recommendations/${id}`, { status }),
    getTasks: () => req(`/tasks`),
    toggleTask: (id) => post(`/tasks/${id}/toggle`),
    getInsights: () => req(`/insights`),
    listPilots: () => req(`/pilots`),
    joinPilot: (id) => post(`/pilots/${id}/join`),
    getSecurity: () => req(`/security`),
    demoGoto: (step) => post(`/demo/step/${step}`),
    reset: () => post(`/demo/reset`),
    onChange,
  };
}

const baseUrl = import.meta.env["VITE_API_BASE_URL"] as string | undefined;
export const api: TrustLoopApi = baseUrl ? createRestApi(baseUrl) : createMockApi();
