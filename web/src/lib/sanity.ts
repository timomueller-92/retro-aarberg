// Daten aus Sanity laden und ins Format der Webseite (types.ts) bringen.
import { createClient } from '@sanity/client';
import { createImageUrlBuilder } from '@sanity/image-url';
import { toHTML } from '@portabletext/to-html';
import type { SiteData, Img, Hero } from './types';

const projectId = import.meta.env.SANITY_PROJECT_ID;
const dataset = import.meta.env.SANITY_DATASET || 'production';

export const sanityConfigured = Boolean(projectId);

const client = sanityConfigured
  ? createClient({ projectId, dataset, apiVersion: '2026-01-01', useCdn: false, perspective: 'published', token: import.meta.env.SANITY_READ_TOKEN })
  : null;
const builder = sanityConfigured ? createImageUrlBuilder({ projectId, dataset }) : null;

function image(i: any, w = 1400): Img | null {
  if (!i?.asset || !builder) return null;
  return { src: builder.image(i).width(w).fit('max').auto('format').url(), srcLarge: builder.image(i).width(2000).fit('max').auto('format').url(), alt: i.alt || '' };
}
const pt = (blocks: any) => (Array.isArray(blocks) ? toHTML(blocks) : '');
const hero = (h: any): Hero => ({ headline: h?.headline || '', subline: h?.subline || '', sticker: h?.sticker || '', image: image(h?.image) });

const QUERY = `{
  "settings": *[_id == "siteSettings"][0],
  "announcement": *[_id == "announcement"][0],
  "hours": *[_id == "openingHours"][0],
  "home": *[_id == "homePage"][0]{..., "menuHighlights": menuHighlights[]->{name, description, price, tags}, "menuPdf": menuPdf.asset->url},
  "categories": *[_type == "eventCategory"]{title, color},
  "events": *[_type == "event" && defined(slug.current)]{..., "slug": slug.current, "category": category->title},
  "sport": *[_type == "sportBroadcast" && dateTime(start) > dateTime(now()) - 60*60*24] | order(start asc),
  "legal": *[_type == "legalPage" && defined(slug.current)]{title, "slug": slug.current, body}
}`;

const COLORS: Record<string, string> = { senf: 'var(--senf)', rose: 'var(--rose)', orange: 'var(--orange)', salbei: 'var(--salbei)', gruen: 'var(--gruen)', sand: 'var(--sand)', petrol: '#1F6B6B' };

export async function sanityData(): Promise<SiteData> {
  const d: any = await client!.fetch(QUERY);
  const s = d.settings || {}, a = d.announcement || {}, h = d.home || {}, oh = d.hours || {};
  const regular: Record<number, [string, string][]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const day of oh.regular || []) if (!day.closed) regular[Number(day.day)] = (day.slots || []).map((x: any) => [x.open, x.close]);
  const linkHref = (c: any) => !c?.target ? '' : c.type === 'telefon' ? `tel:${c.target.replace(/\s/g, '')}` : c.type === 'email' ? `mailto:${c.target}` : c.target;

  return {
    settings: {
      title: s.title || 'Retro Café Bar', phone: s.phone || '', email: s.email || '',
      street: s.address?.street || '', zip: s.address?.zip || '', city: s.address?.city || '',
      directions: s.directions || '', mapsUrl: s.mapsUrl || '',
      social: (s.socialLinks || []).map((x: any) => ({ platform: x.platform, url: x.url })),
    },
    announcement: { active: !!a.active, text: a.text || '', linkLabel: a.link?.label || '', linkHref: linkHref(a.link), showFrom: a.showFrom || null, showUntil: a.showUntil || null },
    heroDay: hero(h.heroDay),
    heroNight: hero(h.heroNight),
    pillars: (h.pillars || []).map((p: any) => ({ title: p.title || '', text: p.text || '', image: image(p.image, 900) })),
    menuHighlights: (h.menuHighlights || []).filter(Boolean).map((m: any) => ({ name: m.name, description: m.description || '', price: Number(m.price) || 0, tags: m.tags || [] })),
    menuPdf: h.menuPdf || null,
    gallery: (h.gallery || []).map((g: any) => image(g)).filter(Boolean) as Img[],
    feiern: { title: h.feiernTeaser?.title || '', text: h.feiernTeaser?.text || '', image: image(h.feiernTeaser?.image, 1000), facts: h.feiernTeaser?.facts || [] },
    openingHours: { regular, exceptions: (oh.exceptions || []).map((x: any) => ({ label: x.label || '', date: x.date || '', note: x.note || '' })) },
    categories: Object.fromEntries((d.categories || []).map((c: any) => [c.title, COLORS[c.color] || 'var(--sand)'])),
    events: (d.events || []).map((e: any) => ({
      slug: e.slug, title: e.title, category: e.category || '', image: image(e.image, 1200), teaser: e.teaser || '',
      bodyHtml: pt(e.body), bullets: e.bullets || [], price: e.price || '',
      registration: e.registration?.enabled ? { label: e.registration.label || 'Anmelden', capacity: e.registration.capacity || null } : null,
      recurrence: { type: e.recurrence?.type || 'once', date: e.recurrence?.date, weekday: e.recurrence?.weekday != null ? Number(e.recurrence.weekday) : undefined, nth: e.recurrence?.nth, until: e.recurrence?.until },
      time: e.time || '20:00', durationH: e.durationH || 2, featured: !!e.featured,
    })),
    sport: (d.sport || []).map((x: any) => ({ match: x.match, competition: x.competition || '', start: x.start, highlight: !!x.highlight })),
    legal: Object.fromEntries((d.legal || []).map((l: any) => [l.slug, { title: l.title, bodyHtml: pt(l.body) }])),
  };
}
