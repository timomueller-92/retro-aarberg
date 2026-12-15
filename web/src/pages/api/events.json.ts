// Für die PHP-Anmeldung: welche Events Anmeldung haben, an welchen Terminen und mit wie vielen Plätzen.
// Wird bei jedem Build neu geschrieben (also auch nach jedem «Veröffentlichen» in Sanity).
import { getData } from '../../lib/data';
import { occurrences, today0, DAY, isoDate, fmtTime } from '../../lib/events';

export async function GET() {
  const d = await getData();
  const t = today0(), to = new Date(t.getTime() + 180 * DAY);
  const out: Record<string, { title: string; capacity: number | null; dates: Record<string, string> }> = {};
  for (const ev of d.events) {
    if (!ev.registration) continue;
    const dates: Record<string, string> = {};
    for (const o of occurrences(ev, new Date(t.getTime() - DAY), to)) dates[isoDate(o.start)] = fmtTime(o.start);
    out[ev.slug] = { title: ev.title, capacity: ev.registration.capacity, dates };
  }
  return new Response(JSON.stringify({ generated: new Date().toISOString(), events: out }, null, 1), { headers: { 'Content-Type': 'application/json' } });
}
