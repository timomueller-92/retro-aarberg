// Gemeinsames Datenformat der Webseite. Kommt aus Sanity (lib/sanity.ts)
// oder – solange kein Sanity-Projekt verbunden ist – aus den Beispieldaten (lib/sample.ts).

export interface Img { src: string; alt: string; srcLarge?: string }

export interface Recurrence {
  type: 'once' | 'weekly' | 'monthly';
  date?: string;      // YYYY-MM-DD (nur einmalig)
  weekday?: number;   // 0 = Sonntag … 6 = Samstag
  nth?: number;       // 1–4 (nur monatlich)
  until?: string;     // YYYY-MM-DD (optional, nur wiederkehrend)
}

export interface EventItem {
  slug: string;
  title: string;
  category: string;
  image: Img | null;
  teaser: string;
  bodyHtml: string;
  bullets: string[];
  price: string;
  registration: { label: string; capacity: number | null } | null;
  recurrence: Recurrence;
  time: string;        // HH:MM
  durationH: number;
  featured: boolean;
}

export interface SportItem { match: string; competition: string; start: string; highlight: boolean }

export interface Hero { headline: string; subline: string; sticker: string; image: Img | null }

export interface SiteData {
  settings: {
    title: string; phone: string; email: string;
    street: string; zip: string; city: string;
    directions: string; mapsUrl: string;
    social: { platform: string; url: string }[];
  };
  announcement: { active: boolean; text: string; linkLabel: string; linkHref: string; showFrom: string | null; showUntil: string | null };
  heroDay: Hero;
  heroNight: Hero;
  pillars: { title: string; text: string; image: Img | null }[];
  menuHighlights: { name: string; description: string; price: number; tags: string[] }[];
  menuPdf: string | null;
  gallery: Img[];
  feiern: { title: string; text: string; image: Img | null; facts: string[] };
  openingHours: {
    regular: Record<number, [string, string][]>; // 0 = Sonntag
    exceptions: { label: string; date: string; note: string }[];
  };
  categories: Record<string, string>; // Name → Farbe (CSS)
  events: EventItem[];
  sport: SportItem[];
  legal: Record<string, { title: string; bodyHtml: string }>;
}
