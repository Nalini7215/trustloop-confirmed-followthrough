import { toast } from 'sonner';
import type { TrustLoopApi, Customer, Meeting, Brief, Summary, Recommendation, Task, Product, DemoState, CallState, CallEvent, Insights, Pilot, SecurityData, Consent, Lang } from './api';
import type { Theme, Monitor, GuardEvent, Audit, AttackResult } from './demo-types';
import { bilingual, normalizeCallEvent } from './live-events';
import { captureCallAudio } from './call-audio';

export const REVIEWED_SECTIONS = ['driver', 'discussed', 'plan', 'signals', 'products'] as const;
type Home = Partial<DemoState> & { customer: Customer; catalogue?: Product[]; recommendations?: Recommendation[]; meetings?: Meeting[] };
type Today = { customers: Customer[]; meetings?: Meeting[]; tasks?: Task[] };
type LiveBrief = Brief & Partial<DemoState> & { recommendations?: Recommendation[]; catalogue?: Product[]; meeting?: Meeting };
export class BackendHttpError extends Error {}

export function createRestApi(root: string, emit: () => void) {
  const customerId = 'c-001';
  const rmId = 'rm-001';
  let sessionId = '';
  let summaryId = '';
  let home: Home | undefined;
  let today: Today | undefined;
  let summary: Summary = { meetingId: '', status: 'draft', discussed: [], actions: [] };
  let meeting: Meeting = { id: '', customerId, rmName: bilingual('Nok'), topic: bilingual(''), slot: bilingual(''), channel: bilingual('In-app call'), status: 'requested' };
  let captions: CallState['captions'] = [];
  let cues: CallState['cues'] = [];
  let partial: CallState['partial'];
  let catalogue: Product[] = [];
  let recommendations: Recommendation[] = [];
  const d: DemoState = { consent: { recording: false, ai: false, marketing: false }, connection: 'idle', aiOn: true, signals: [], asks: [], disclosures: [], reviews: [], homeCards: [], dismissedCues: {}, reminders: {}, productResponses: {}, invitation: null, feedback: [], themes: [], batchStep: 0, batchRunning: false, guardEvents: [], audit: [], monitors: [], attacks: [], tokens: 0, asrSeconds: 0, cost: 0 };
  let socket: WebSocket | undefined;
  let socketReady: Promise<WebSocket> | undefined;
  let stopAudio: (() => void) | undefined;
  let batch: EventSource | undefined;
  let admin: WebSocket | undefined;
  let disposed = false;
  let draftRequest: Promise<Summary> | undefined;
  let previewDraft: { key: string; pilot: Pilot } | undefined;
  let reconnect: ReturnType<typeof setTimeout> | undefined;
  const subscribers = new Set<(e: CallEvent) => void>();
  const language = (): Lang => {
    try { return localStorage.getItem('tl-lang') === 'th' ? 'th' : 'en'; } catch { return 'en'; }
  };
  const msg = (en: string, th: string) => language() === 'th' ? th : en;
  async function req<T>(path: string, init?: RequestInit): Promise<T> {
    let res: Response;
    try {
      res = await fetch(`${root}${path}`, { ...init, signal: init?.signal ?? AbortSignal.timeout(8000), headers: { ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...init?.headers } });
    } catch (error) {
      toast.error(msg('Backend connection unavailable', 'ไม่สามารถเชื่อมต่อระบบได้'));
      throw error;
    }
    if (!res.ok) {
      const message = msg(`Backend request failed (${res.status})`, `คำขอไม่สำเร็จ (${res.status})`);
      toast.error(message);
      throw new BackendHttpError(message);
    }
    return res.status === 204 ? undefined as T : await res.json() as T;
  }
  async function mutation<T>(path: string, body: unknown = {}, method = 'POST'): Promise<T> {
    const result = await req<T>(path, { method, body: JSON.stringify(body) });
    emit();
    return result;
  }
  function applyHome(h: Home) {
    home = h;
    for (const key of ['consent', 'signals', 'homeCards', 'productResponses', 'reminders', 'invitation'] as const) {
      if (h[key] !== undefined) Object.assign(d, { [key]: h[key] });
    }
    if (h.catalogue) catalogue = h.catalogue;
    if (h.recommendations) recommendations = h.recommendations;
    if (!sessionId && h.meetings?.[0]) meeting = h.meetings[0];
  }
  const loadHome = async (id = customerId) => {
    const h = await req<Home>(`/api/customers/${encodeURIComponent(id)}/home`);
    if (id === customerId) applyHome(h);
    return h;
  };
  const loadToday = async () => {
    today = await req<Today>(`/api/rm/${rmId}/today`);
    if (!sessionId && today.meetings?.[0]) meeting = today.meetings[0];
    return today;
  };
  function applyEvent(e: CallEvent) {
    if (e.type === 'caption.partial') partial = { speaker: e.speaker, text: e.text, at: e.t };
    if (e.type === 'caption.final' || e.type === 'caption') {
      partial = undefined;
      captions = [...captions.filter(c => c.id !== e.caption.id), e.caption];
    }
    if (e.type === 'cue.new' || e.type === 'cue') cues = [...cues.filter(c => c.id !== e.cue.id), e.cue];
    if (e.type === 'ask.new') d.asks = [...d.asks.filter(a => a.id !== e.ask.id), e.ask];
    if (e.type === 'ask.done' || e.type === 'disclosure.done') {
      const list = e.type === 'ask.done' ? d.asks : d.disclosures;
      const item = list.find(x => x.id === e.id);
      if (item) { item.done = true; item.at = e.t; }
    }
    if (e.type === 'cost.update') Object.assign(d, { cost: e.cost, tokens: e.tokens, asrSeconds: e.asrSeconds });
    if (e.type === 'guardrail.event') { const last = captions[captions.length - 1]; d.guardEvents.unshift(e.event.afterCaption || !last ? e.event : { ...e.event, afterCaption: last.id }); }
    if (e.type === 'ai.paused') d.aiOn = false;
    if (e.type === 'call.ended' || e.type === 'ended') {
      meeting.status = 'ended'; d.connection = 'ended'; partial = undefined;
      stopAudio?.(); stopAudio = undefined;
    }
    subscribers.forEach(cb => cb(e));
    emit();
  }
  function ensureSocket(): Promise<WebSocket> {
    if (!sessionId) return Promise.reject(new Error(msg('Confirm call preferences first', 'กรุณายืนยันความยินยอมก่อน')));
    if (socket?.readyState === WebSocket.OPEN) return Promise.resolve(socket);
    if (socketReady) return socketReady;
    socketReady = new Promise((resolve, reject) => {
      const ws = new WebSocket(`${root.replace(/^http/, 'ws')}/ws/call/${encodeURIComponent(sessionId)}`);
      socket = ws;
      const timeout = setTimeout(() => { ws.close(); reject(new Error('Call connection timed out')); }, 8000);
      ws.onopen = () => { clearTimeout(timeout); socketReady = undefined; resolve(ws); };
      ws.onerror = () => { clearTimeout(timeout); socketReady = undefined; reject(new Error('Call connection failed')); };
      ws.onmessage = event => {
        try { const e = normalizeCallEvent(JSON.parse(String(event.data))); if (e) applyEvent(e); } catch { /* invalid frame */ }
      };
      ws.onclose = () => {
        if (socket !== ws) return;
        clearTimeout(timeout); socketReady = undefined; socket = undefined;
        stopAudio?.(); stopAudio = undefined;
        if (!disposed && d.connection === 'in_call') {
          toast.error(msg('Call connection lost; microphone stopped', 'การเชื่อมต่อขาด ไมค์หยุดแล้ว'));
          reconnect = setTimeout(() => { void ensureSocket().catch(() => {}); }, 1500);
        }
      };
    });
    return socketReady;
  }
  const requireSession = () => { if (!sessionId) throw new Error('Confirm call preferences first'); return encodeURIComponent(sessionId); };
  const requireSummary = () => { if (!summaryId) throw new Error('No summary available yet'); return encodeURIComponent(summaryId); };
  const patchSummary = async (edits: unknown) => {
    const result = await mutation<Summary>(`/api/summaries/${requireSummary()}`, edits, 'PATCH');
    if (result) summary = result;
    d.reviews = []; emit(); return summary;
  };
  const createSession = async (consent: Consent) => {
    if (!consent.recording) throw new Error('Recording consent required');
    const result = await mutation<{ id?: string; sessionId?: string; meeting?: Meeting }>('/api/sessions', { customerId, rmId, consents: consent, language: language() });
    const id = result.sessionId ?? result.id;
    if (!id) throw new Error('Backend did not return a sessionId');
    stopAudio?.(); socket?.close(); socket = undefined; socketReady = undefined;
    clearTimeout(reconnect); sessionId = id; summaryId = ''; draftRequest = undefined;
    summary = { meetingId: id, status: 'draft', discussed: [], actions: [] };
    captions = []; cues = []; partial = undefined; d.reviews = []; d.asks = []; d.wrapWarnings = [];
    meeting = result.meeting ?? { ...meeting, id, status: 'scheduled' };
    d.consent = { ...consent }; d.connection = 'idle'; emit(); return meeting;
  };
  const live: TrustLoopApi = {
    mode: 'LIVE',
    getCustomer: async id => (await loadHome(id)).customer,
    listCustomers: async () => (await loadToday()).customers,
    listMeetings: async () => (await loadToday()).meetings ?? [],
    getMeeting: async () => structuredClone(meeting),
    requestMeeting: async () => createSession(d.consent),
    getBrief: async () => {
      const brief = await req<LiveBrief>(`/api/customers/${customerId}/brief`);
      if (brief.recommendations) recommendations = brief.recommendations;
      if (brief.catalogue) catalogue = brief.catalogue;
      if (brief.disclosures) d.disclosures = brief.disclosures;
      if (brief.signals) d.signals = brief.signals;
      if (!sessionId && brief.meeting) meeting = brief.meeting;
      return brief;
    },
    getCallState: async () => structuredClone({ meeting, captions, cues, ...(partial ? { partial } : {}) }),
    setConsent: async consent => { await createSession(consent); },
    connectCall: async () => { await ensureSocket(); d.connection = 'in_call'; meeting.status = 'live'; emit(); },
    startCall: async () => live.connectCall(),
    startMicrophone: async deviceId => {
      await live.connectCall();
      const ws = await ensureSocket();
      stopAudio?.();
      stopAudio = await captureCallAudio((speaker, frame) => {
        if (ws.readyState !== WebSocket.OPEN) return;
        ws.send(JSON.stringify({ type: 'channel', speaker })); ws.send(frame);
      }, deviceId);
    },
    stopMicrophone: async () => { stopAudio?.(); stopAudio = undefined; },
    uploadCall: async file => {
      await live.connectCall();
      stopAudio?.(); stopAudio = undefined;
      const data = new FormData(); data.append('file', file);
      await req(`/api/calls/${requireSession()}/upload`, { method: 'POST', body: data }); emit();
    },
    replayCall: async () => {
      await live.connectCall();
      stopAudio?.(); stopAudio = undefined; captions = []; cues = []; partial = undefined;
      await mutation(`/api/calls/${requireSession()}/replay`);
    },
    endCall: async () => {
      const result = await mutation<{ warnings?: string[] }>(`/api/calls/${requireSession()}/end`);
      d.wrapWarnings = result?.warnings ?? [];
      applyEvent({ type: 'call.ended' });
    },
    subscribeCall: (_id, cb) => { subscribers.add(cb); if (sessionId) void ensureSocket().catch(() => {}); return () => { subscribers.delete(cb); }; },
    getSummary: async () => {
      if (!summaryId && sessionId && meeting.status === 'ended') {
        if (!draftRequest) draftRequest = (async () => {
          const draft = await mutation<Summary & { id: string }>(`/api/calls/${requireSession()}/summary`);
          if (!draft.id) throw new Error('Backend did not return a summary id');
          summaryId = draft.id; summary = draft; return draft;
        })().catch(error => { draftRequest = undefined; throw error; });
        await draftRequest;
      } else if (!summaryId && !sessionId) {
        const inbox = await req<{ summaries?: Array<{ id: string }> } | Array<{ id: string }>>(`/api/customers/${customerId}/inbox`);
        summaryId = (Array.isArray(inbox) ? inbox : inbox.summaries)?.[0]?.id ?? '';
      }
      if (summaryId) {
        const result = await req<Summary & { plan?: Summary['actions']; signals?: DemoState['signals']; products?: Recommendation[] }>(`/api/summaries/${requireSummary()}?lang=${language()}`);
        summary = { ...result, actions: result.plan ?? result.actions ?? [], discussed: result.discussed ?? [] };
        if (result.signals) d.signals = result.signals;
        if (result.products) recommendations = result.products;
      }
      return structuredClone(summary);
    },
    updateSummaryItem: async (_id, itemId, text) => patchSummary({ itemId, text }),
    editSignal: async (id, text) => { await patchSummary({ signals: [{ id, text }] }); },
    editRecommendation: async (id, text) => { await patchSummary({ products: [{ id, text }] }); },
    approveSummary: async () => {
      if (!REVIEWED_SECTIONS.every(s => d.reviews.includes(s))) throw new Error('Review all five sections before approval');
      const result = await mutation<Summary>(`/api/summaries/${requireSummary()}/approve`, { reviewedSections: [...REVIEWED_SECTIONS] });
      summary = result ?? { ...summary, status: 'rm_approved' }; return summary;
    },
    reviewSection: async (id, checked) => { d.reviews = d.reviews.filter(s => s !== id); if (checked) d.reviews.push(id); emit(); },
    correctSignal: async (id, value) => { await mutation(`/api/summaries/${requireSummary()}/signals/${encodeURIComponent(id)}`, { action: value === undefined ? 'confirm' : 'correct', ...(value === undefined ? {} : { value }) }); },
    confirmSummary: async (_id, confirmed, note) => patchSummary({ status: confirmed ? 'customer_confirmed' : 'customer_disputed', ...(note ? { customerNote: note } : {}) }),
    getRecommendations: async id => (await loadHome(id)).recommendations ?? recommendations,
    setRecommendation: async (id, status) => { await patchSummary({ products: [{ id, status }] }); },
    getCatalogue: async () => { if (!home) await loadHome(); return structuredClone(catalogue); },
    getTasks: async () => (await loadToday()).tasks ?? [],
    toggleTask: async id => { await patchSummary({ plan: [{ id, done: !(today?.tasks?.find(t => t.id === id)?.done ?? false) }] }); },
    respondProduct: async (id, response, date) => {
      await mutation('/api/feedback', { customerId, productId: id, event: response === 'later' ? 'remind' : response === 'declined' ? 'not_interested' : response, ...(date ? { remindAt: date } : {}) });
    },
    dismissCue: async (id, reason) => { await mutation(`/api/cues/${encodeURIComponent(id)}/dismiss`, { reason }); d.dismissedCues[id] = reason; emit(); },
    toggleCheck: async (kind, id) => {
      if (kind === 'disclosures') throw new Error('Disclosure completion is supplied by live events');
      await mutation(`/api/asks/${encodeURIComponent(id)}/done`);
      const item = d.asks.find(a => a.id === id); if (item) item.done = true; emit();
    },
    getInsights: async () => {
      const [stats, themes] = await Promise.all([req<Insights>('/api/insights/kpis'), req<Theme[]>('/api/insights/themes')]);
      d.themes = themes; return stats;
    },
    getTheme: id => req(`/api/insights/themes/${encodeURIComponent(id)}`),
    routeTheme: async (id, target) => { await mutation(`/api/insights/themes/${encodeURIComponent(id)}/approve`); await mutation(`/api/insights/themes/${encodeURIComponent(id)}/route`, { to: target }); },
    advanceTheme: async id => { await mutation(`/api/insights/themes/${encodeURIComponent(id)}/approve`); },
    runBatch: async () => {
      batch?.close();
      batch = new EventSource(`${root}/api/batch/stream`);
      d.batchRunning = true; d.batchStep = 0; emit();
      const progress = (event: MessageEvent<string>) => {
        try { const p = JSON.parse(event.data) as { step?: number; done?: boolean }; d.batchStep = p.step ?? d.batchStep; if (p.done) { d.batchRunning = false; batch?.close(); } emit(); } catch { /* invalid progress */ }
      };
      batch.onmessage = progress; batch.addEventListener('progress', progress);
      batch.addEventListener('done', () => { d.batchRunning = false; d.batchStep = 6; batch?.close(); emit(); });
      batch.onerror = () => { d.batchRunning = false; batch?.close(); toast.error(msg('Batch progress connection lost', 'การเชื่อมต่อความคืบหน้าขาด')); emit(); };
      try { await mutation('/api/batch/run'); } catch (e) { d.batchRunning = false; batch.close(); emit(); throw e; }
    },
    listPilots: () => req('/api/pilots'),
    createPilot: async input => {
      if (previewDraft?.key === JSON.stringify(input)) {
        const pilot = previewDraft.pilot; previewDraft = undefined; return pilot;
      }
      return mutation('/api/pilots', input);
    },
    previewCohort: async input => {
      const key = JSON.stringify(input);
      const draft = previewDraft?.key === key ? previewDraft.pilot : await mutation<Pilot>('/api/pilots', input);
      previewDraft = { key, pilot: draft };
      const preview = await mutation<number | { count: number }>(`/api/pilots/${encodeURIComponent(draft.id)}/preview`, input);
      return typeof preview === 'number' ? preview : preview.count;
    },
    launchPilot: async id => { await mutation(`/api/pilots/${encodeURIComponent(id)}/launch`); },
    getPilotResults: id => req(`/api/pilots/${encodeURIComponent(id)}/results`),
    joinPilot: async id => { await mutation(`/api/pilots/${encodeURIComponent(id)}/join`, { customerId }); },
    leavePilot: async id => { await mutation(`/api/pilots/${encodeURIComponent(id)}/leave`, { customerId }); },
    pilotFeedback: async (id, positive, comment) => { await mutation(`/api/pilots/${encodeURIComponent(id)}/feedback`, { customerId, positive, comment }); },
    declinePilot: async () => { d.invitation = null; emit(); },
    getDemoState: async area => {
      await loadHome();
      if (area === 'security') {
        const [kill, monitors, guards, audit, cost] = await Promise.all([req<{ aiOn: boolean }>('/api/admin/killswitch'), req<Monitor[]>('/api/admin/monitors'), req<GuardEvent[]>('/api/admin/guardrails'), req<Audit[]>('/api/admin/audit'), req<{ tokens: number; asrSeconds: number; cost: number }>('/api/admin/cost')]);
        const normalizedGuards = guards.map(g => {
          const wire = g as GuardEvent & { guardType?: string };
          return { ...g, type: wire.guardType ?? g.type, detail: bilingual(g.detail) };
        });
        Object.assign(d, { aiOn: kill.aiOn, monitors, guardEvents: normalizedGuards, audit, ...cost });
        if (!admin) {
          admin = new WebSocket(`${root.replace(/^http/, 'ws')}/ws/admin`);
          admin.onmessage = event => { try { const e = normalizeCallEvent(JSON.parse(String(event.data))); if (e) applyEvent(e); } catch { /* invalid event */ } };
        }
      }
      if (area === 'insights') d.themes = await req('/api/insights/themes');
      return structuredClone(d);
    },
    getSecurity: async () => ({ controls: [], events: [], model: { name: '', region: bilingual(''), retention: bilingual(''), humanApproval: bilingual('') } }) as SecurityData,
    setAi: async on => { await mutation('/api/admin/killswitch', { aiOn: on }); d.aiOn = on; emit(); },
    requestResume: async id => { await mutation(`/api/admin/products/${encodeURIComponent(id)}/resume`); },
    runAttacks: async () => { d.attacks = await mutation<AttackResult[]>('/api/admin/redteam/run'); emit(); return structuredClone(d.attacks); },
    reportProblem: async note => { await patchSummary({ customerNote: note, status: 'customer_disputed' }); },
    demoGoto: async step => {
      // No arbitrary-state endpoint was supplied; navigation must not fabricate live state or consent.
      if (step === 1) await live.reset();
      else toast.info(msg('LIVE: opening current backend state; use MOCK for instant demo jumps', 'LIVE: เปิดสถานะปัจจุบัน ใช้ MOCK เพื่อข้ามขั้นตอนเดโม'));
    },
    reset: async () => { await mutation('/api/demo/reset'); dispose(); sessionId = ''; summaryId = ''; draftRequest = undefined; previewDraft = undefined; home = undefined; today = undefined; captions = []; cues = []; partial = undefined; d.reviews = []; d.connection = 'idle'; d.consent = { recording: false, ai: false, marketing: false }; summary = { meetingId: '', status: 'draft', discussed: [], actions: [] }; disposed = false; emit(); },
    onChange: () => () => {},
  };
  function dispose() {
    disposed = true; clearTimeout(reconnect); stopAudio?.(); stopAudio = undefined;
    socket?.close(); socket = undefined; socketReady = undefined;
    admin?.close(); admin = undefined; batch?.close(); batch = undefined;
  }
  return { api: live, probe: async () => { await loadHome(); }, dispose };
}