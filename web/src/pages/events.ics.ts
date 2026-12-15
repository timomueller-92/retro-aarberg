// Kalender-Abo für Stammgäste: /events.ics (wird bei jedem Build neu erzeugt)
import { getData } from '../lib/data';
import { upcoming } from '../lib/events';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export async function GET({ site }: { site?: URL }) {
  const d = await getData();
  const base = site?.toString().replace(/\/$/, '') || '';
  const loc = esc(`${d.settings.title}, ${d.settings.street}, ${d.settings.zip} ${d.settings.city}`);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Retro Cafe Bar Aarberg//Events//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:Retro Café Bar Aarberg', 'X-WR-TIMEZONE:Europe/Zurich', 'REFRESH-INTERVAL;VALUE=DURATION:PT12H'];
  for (const o of upcoming(d.events, 90)) {
    lines.push('BEGIN:VEVENT', `UID:${o.event.slug}-${stamp(o.start)}@retroaarberg.ch`, `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(o.start)}`, `DTEND:${stamp(o.end)}`, `SUMMARY:${esc(o.event.title)}`, `DESCRIPTION:${esc(o.event.teaser)}`,
      `LOCATION:${loc}`, `URL:${base}/events/${o.event.slug}`, 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return new Response(lines.join('\r\n'), { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
}
