import type { SiteData } from './types';
import { sampleData } from './sample';
import { sanityConfigured, sanityData } from './sanity';

let cache: Promise<SiteData> | null = null;

/** Einmal pro Build laden. Ohne SANITY_PROJECT_ID: Beispieldaten. */
export function getData(): Promise<SiteData> {
  if (!cache) cache = sanityConfigured ? sanityData() : Promise.resolve(sampleData());
  return cache;
}

export const API_BASE = import.meta.env.PUBLIC_API_BASE || '/api';

/** «Text *kursiv*» → «Text <em>kursiv</em>», alles andere escaped. */
export function emph(s: string) {
  const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc.replace(/\*(.+?)\*/g, '<em>$1</em>');
}
export const chf = (n: number) => n.toFixed(2);
