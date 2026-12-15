// Alles, was von der aktuellen Uhrzeit abhängt, passiert im Browser.
// So stimmt die statische Seite auch zwischen zwei Builds.

const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => [...root.querySelectorAll<T>(s)];
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const WD_LONG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

/* ---------- Öffnungszeiten: Live-Status und heutiger Tag ---------- */
function openState(hours: Record<string, [string, string][]>, now = new Date()) {
  const wd = now.getDay(), mins = now.getHours() * 60 + now.getMinutes();
  for (const [o, c] of hours[wd] || []) if (mins >= toMin(o) && mins < toMin(c)) return { open: true, text: `Jetzt offen · bis ${c === '24:00' ? 'Mitternacht' : c}` };
  for (let i = 0; i < 8; i++) {
    const d = (wd + i) % 7;
    for (const [o] of hours[d] || []) {
      if (i === 0 && toMin(o) <= mins) continue;
      return { open: false, text: `Geschlossen · öffnet ${i === 0 ? 'heute' : i === 1 ? 'morgen' : WD_LONG[d]} ${o}` };
    }
  }
  return { open: false, text: 'Geschlossen' };
}

function tick() {
  const now = new Date();
  const hoursEl = $('#hours-data');
  if (hoursEl) {
    const s = openState(JSON.parse(hoursEl.textContent || '{}'), now);
    $$('[data-status]').forEach((el) => { el.className = `status mono ${s.open ? 'open' : 'closed'}`; const t = $('[data-status-text]', el); if (t) t.textContent = s.text; });
    $$('tr[data-day]').forEach((tr) => tr.classList.toggle('today', Number(tr.dataset.day) === now.getDay()));
  }
  // Tag- bzw. Abend-Hero (ab 17 Uhr Seite B)
  const night = now.getHours() >= 17;
  $$('[data-hero]').forEach((el) => { el.hidden = (el.dataset.hero === 'night') !== night; });
  // Vergangenes ausblenden
  $$('[data-end]').forEach((el) => { if (new Date(el.dataset.end!).getTime() < now.getTime()) el.hidden = true; });
  $$('.tracklist').forEach((ol) => { let n = 1; $$('.track:not([hidden]) .no', ol).forEach((no) => { no.textContent = String(n++).padStart(2, '0'); }); });
  // Banner mit Zeitfenster
  $$('[data-show-from], [data-show-until]').forEach((el) => {
    const from = el.dataset.showFrom ? new Date(el.dataset.showFrom) : null, until = el.dataset.showUntil ? new Date(el.dataset.showUntil) : null;
    el.hidden = Boolean((from && now < from) || (until && now > until));
  });
  updateGroups();
}

/* ---------- Events-Übersicht: Filter und leere Gruppen ---------- */
let activeCat = '';
function updateGroups() {
  $$('[data-group]').forEach((g) => {
    const visible = $$('.ticket', g).filter((t) => { const hideByCat = activeCat && t.dataset.cat !== activeCat; t.style.display = hideByCat ? 'none' : ''; return !hideByCat && !t.hidden; });
    g.hidden = visible.length === 0;
  });
  const empty = $('[data-empty]');
  if (empty) empty.hidden = $$('[data-group]').some((g) => !g.hidden);
}
$('[data-filters]')?.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button'); if (!b) return;
  activeCat = b.dataset.cat || '';
  $$('button', b.parentElement!).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  updateGroups();
});

/* ---------- Event-Seite: Anmeldung, Kalender, Teilen ---------- */
interface EvData { slug: string; title: string; quiz: boolean; capacity: number | null; dates: { date: string; time: string; end: string; label: string }[]; api: string; recurring: boolean }
const evEl = $('[data-event]');
if (evEl) initEvent(JSON.parse(evEl.dataset.event!) as EvData);

function initEvent(ev: EvData) {
  const note = $('[data-note]'), form = $<HTMLFormElement>('[data-reg-form]'), open = $<HTMLButtonElement>('[data-reg-open]'), done = $('[data-reg-done]');
  let counts: Record<string, number> = {};
  const dates = () => ev.dates.filter((d) => new Date(d.end).getTime() > Date.now());
  const left = (date: string) => (ev.capacity ? ev.capacity - (counts[date] || 0) : Infinity);

  // Alle Termine vorbei, seit die Seite gebaut wurde?
  if (dates().length === 0 && ev.dates.length > 0) {
    $(ev.recurring ? '[data-paused]' : '[data-past]')!.hidden = false;
    open?.remove(); form?.remove(); $('.infocard .row')?.remove();
  }

  function renderSeats() {
    const sel = $<HTMLSelectElement>('#rf-date'); if (!sel) return;
    const keep = sel.value;
    sel.innerHTML = dates().map((d) => { const l = left(d.date); return `<option value="${d.date}" ${l <= 0 ? 'disabled' : ''}>${d.label}${l <= 0 ? ' · ausgebucht' : ev.capacity ? ` · noch ${l} frei` : ''}</option>`; }).join('');
    const opt = [...sel.options].find((o) => o.value === keep && !o.disabled) || [...sel.options].find((o) => !o.disabled);
    if (opt) sel.value = opt.value;
    ($('[data-date-wrap]') as HTMLElement).style.display = dates().length > 1 ? '' : 'none';
    const first = dates()[0];
    const wrap = $('[data-seats-wrap]');
    if (wrap && first && ev.capacity) { wrap.hidden = false; const l = left(first.date); $('[data-seats]')!.textContent = l <= 0 ? 'Ausgebucht' : `Noch ${l} von ${ev.capacity} frei`; }
    const allFull = dates().length > 0 && dates().every((d) => left(d.date) <= 0);
    if (open && allFull) { open.textContent = 'Ausgebucht'; open.setAttribute('aria-disabled', 'true'); }
  }
  if (form && ev.capacity) {
    fetch(`${ev.api}/plaetze.php?event=${encodeURIComponent(ev.slug)}`).then((r) => (r.ok ? r.json() : {})).then((c) => { counts = c || {}; renderSeats(); }).catch(() => renderSeats());
  } else renderSeats();

  open?.addEventListener('click', () => {
    if (open.getAttribute('aria-disabled') === 'true') return;
    form!.hidden = false; open.hidden = true; $<HTMLInputElement>('#rf-name')?.focus();
  });

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('[data-err]')!, fd = new FormData(form);
    const name = String(fd.get('name') || '').trim(), email = String(fd.get('email') || '').trim(), persons = Math.round(Number(fd.get('persons')));
    const date = String(fd.get('date') || '');
    if (!name) return void (err.textContent = 'Bitte gib deinen Namen ein.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return void (err.textContent = 'Bitte gib eine gültige E-Mail-Adresse ein.');
    if (!(persons >= 1 && persons <= 20)) return void (err.textContent = 'Bitte zwischen 1 und 20 Personen angeben.');
    if (!date) return void (err.textContent = 'Bitte wähle einen Termin.');
    if (persons > left(date)) return void (err.textContent = left(date) <= 0 ? 'Dieser Termin ist leider ausgebucht.' : `Für diesen Termin sind nur noch ${left(date)} Plätze frei.`);
    err.textContent = '';
    const btn = $<HTMLButtonElement>('button[type=submit]', form)!; btn.disabled = true; btn.textContent = 'Wird gesendet …';
    try {
      const res = await fetch(`${ev.api}/anmeldung.php`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: ev.slug, date, name, email, phone: String(fd.get('phone') || ''), persons, note: String(fd.get('note') || ''), website: String(fd.get('website') || '') }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) throw new Error(out.error || 'Die Anmeldung hat nicht geklappt. Bitte versuch es nochmals oder ruf uns an.');
      form.hidden = true; done!.hidden = false;
      const d = ev.dates.find((x) => x.date === date)!;
      done!.textContent = `Danke, ${name}! Du bist für ${d.label.split(' · ')[0]} angemeldet. Die Bestätigung geht an ${email}.`;
    } catch (x) {
      err.textContent = (x as Error).message;
      btn.disabled = false; btn.textContent = 'Verbindlich anmelden';
    }
  });

  $('[data-ics]')?.addEventListener('click', () => {
    const d = dates()[0]; if (!d) return;
    const start = new Date(`${d.date}T${d.time}:00`), end = new Date(d.end);
    const st = (x: Date) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Retro Cafe Bar//DE', 'BEGIN:VEVENT', `UID:${ev.slug}-${st(start)}@retroaarberg.ch`, `DTSTAMP:${st(new Date())}`,
      `DTSTART:${st(start)}`, `DTEND:${st(end)}`, `SUMMARY:${ev.title}`, 'LOCATION:Retro Café Bar\\, Bahnhofstrasse 19\\, 3270 Aarberg', `URL:${location.href}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = `${ev.slug}.ics`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  $('[data-share]')?.addEventListener('click', async () => {
    try {
      if (navigator.share) await navigator.share({ title: ev.title, url: location.href });
      else { await navigator.clipboard.writeText(location.href); if (note) note.textContent = 'Link kopiert.'; }
    } catch { /* abgebrochen */ }
  });
}

tick();
setInterval(tick, 60_000);
