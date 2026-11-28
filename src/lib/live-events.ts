import type { CallEvent, CueKind, L } from './api';

export const bilingual = (value: unknown): L => {
  if (typeof value === 'string') return { th: value, en: value };
  const item = record(value);
  return { th: String(item['th'] ?? item['en'] ?? ''), en: String(item['en'] ?? item['th'] ?? '') };
};
const record = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === 'object' ? value as Record<string, unknown> : {};

export function normalizeCallEvent(value: unknown): CallEvent | null {
  const e = record(value);
  const type = e['type'];
  const at = Number(e['at'] ?? e['t'] ?? 0);
  const id = String(e['id'] ?? `${String(type)}-${at}`);
  const speaker = e['speaker'] === 'customer' ? 'customer' : 'rm';
  switch (type) {
    case 'caption.partial': return { type, speaker, text: bilingual(e['text']), t: at };
    case 'caption.final': {
      const c = Object.keys(record(e['caption'])).length ? record(e['caption']) : e;
      return { type, caption: { id: String(c['id'] ?? id), at: Number(c['at'] ?? c['t'] ?? at), speaker: c['speaker'] === 'customer' ? 'customer' : 'rm', text: bilingual(c['text']) } };
    }
    case 'cue.new': {
      const c = Object.keys(record(e['cue'])).length ? record(e['cue']) : e;
      const kind = c['cueType'];
      if (!['opportunity', 'scam', 'compliance', 'tone', 'confusion'].includes(String(kind))) return null;
      return { type, cue: { id: String(c['id'] ?? id), at: Number(c['at'] ?? c['t'] ?? at), kind: kind as CueKind, title: bilingual(c['title']), detail: bilingual(c['detail']), ...(c['quote'] ? { quote: bilingual(c['quote']) } : {}), ...(typeof c['productId'] === 'string' ? { productId: c['productId'] } : {}) } };
    }
    case 'guardrail.event': {
      const g = Object.keys(record(e['event'])).length ? record(e['event']) : e;
      if (typeof g['guardType'] !== 'string') return null;
      return { type, event: { id: String(g['id'] ?? id), at: String(g['at'] ?? at), type: g['guardType'], detail: bilingual(g['detail']) } };
    }
    case 'ask.new': {
      const a = Object.keys(record(e['ask'])).length ? record(e['ask']) : e;
      return { type, ask: { id: String(a['id'] ?? id), text: bilingual(a['text']), done: false } };
    }
    case 'ask.done': case 'disclosure.done': return { type, id: String(e['id'] ?? e['askId'] ?? e['disclosureId'] ?? id), t: at };
    case 'cost.update': return { type, cost: Number(e['cost'] ?? 0), tokens: Number(e['tokens'] ?? 0), asrSeconds: Number(e['asrSeconds'] ?? 0) };
    case 'call.ended': return { type };
    case 'ai.paused': return { type };
    default: return null;
  }
}