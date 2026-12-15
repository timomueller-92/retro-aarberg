// Termine aus wiederkehrenden Events berechnen.
// Der Build läuft mit TZ=Europe/Zurich (siehe package.json), damit Datum und Uhrzeit stimmen.
import type { EventItem } from './types';

export const DAY = 864e5;
export const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
export const WD_LONG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
export const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const NTH = ['', 'ersten', 'zweiten', 'dritten', 'vierten'];

export const pad = (n: number) => String(n).padStart(2, '0');
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fmtDate = (d: Date) => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`;
export const fmtTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const fullDate = (d: Date) => `${WD_LONG[d.getDay()]}, ${d.getDate()}. ${MONTHS[d.getMonth()]}`;
export const at = (date: string, time = '00:00') => new Date(`${date}T${time}:00`);

export function today0() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }

export interface Occurrence { event: EventItem; start: Date; end: Date }

export function occurrences(ev: EventItem, from: Date, to: Date): Occurrence[] {
  const r = ev.recurrence, out: Occurrence[] = [];
  const mk = (start: Date) => ({ event: ev, start, end: new Date(start.getTime() + (ev.durationH || 2) * 36e5) });
  if (r.type === 'once') {
    if (!r.date) return out;
    const s = at(r.date, ev.time);
    if (s >= from && s <= to) out.push(mk(s));
    return out;
  }
  const until = r.until ? at(r.until, '23:59') : null;
  const [h, m] = (ev.time || '20:00').split(':').map(Number);
  const d = new Date(from); d.setHours(0, 0, 0, 0);
  for (; d <= to; d.setDate(d.getDate() + 1)) {
    if (until && d > until) break;
    if (d.getDay() !== r.weekday) continue;
    if (r.type === 'monthly' && Math.ceil(d.getDate() / 7) !== (r.nth || 1)) continue;
    const s = new Date(d); s.setHours(h, m, 0, 0);
    out.push(mk(s));
  }
  return out;
}

/** Alle Termine im Zeitfenster, sortiert. fromDays/toDays relativ zu heute. */
export function allOccurrences(events: EventItem[], fromDays: number, toDays: number) {
  const t = today0();
  const from = new Date(t.getTime() + fromDays * DAY), to = new Date(t.getTime() + toDays * DAY);
  return events.flatMap((e) => occurrences(e, from, to)).sort((a, b) => a.start.getTime() - b.start.getTime());
}

/** Kommende Termine (noch nicht zu Ende). Der Browser blendet später zusätzlich aus, was inzwischen vorbei ist. */
export const upcoming = (events: EventItem[], days = 70) => allOccurrences(events, -1, days).filter((o) => o.end.getTime() > Date.now());

export function recurrenceText(ev: EventItem) {
  const r = ev.recurrence;
  if (r.type === 'once') return '';
  const base = r.type === 'weekly' ? `Jeden ${WD_LONG[r.weekday ?? 0]}` : `Jeden ${NTH[r.nth || 1]} ${WD_LONG[r.weekday ?? 0]} im Monat`;
  return base + (r.until ? ` bis ${fmtDate(at(r.until))}` : '');
}

export function dayLabel(d: Date) {
  const diff = Math.round((new Date(d).setHours(0, 0, 0, 0) - today0().getTime()) / DAY);
  if (diff === 0) return 'Heute';
  if (diff === 1) return 'Morgen';
  return `${WD[d.getDay()]} ${fmtDate(d)}`;
}

/** Webadresse eines Events nach Konzept: wiederkehrend nur Name, einmalig Name + Datum. */
export function slugify(s: string) {
  return s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[éèê]/g, 'e').replace(/[àâ]/g, 'a')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event';
}
