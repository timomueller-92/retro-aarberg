import { defineArrayMember, defineField, defineType } from 'sanity'
import { WEEKDAYS, timeRule } from './objects'

export const siteSettings = defineType({
  name: 'siteSettings', title: 'Einstellungen', type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Name', type: 'string', initialValue: 'Retro Café Bar' }),
    defineField({ name: 'address', title: 'Adresse', type: 'object', fields: [
      defineField({ name: 'street', title: 'Strasse', type: 'string' }),
      defineField({ name: 'zip', title: 'PLZ', type: 'string' }),
      defineField({ name: 'city', title: 'Ort', type: 'string' }),
    ] }),
    defineField({ name: 'phone', title: 'Telefon', type: 'string' }),
    defineField({ name: 'email', title: 'E-Mail', type: 'string' }),
    defineField({ name: 'directions', title: 'Anfahrt (kurz)', type: 'string', description: 'z.B. «2 Minuten zu Fuss vom Bahnhof Aarberg»' }),
    defineField({ name: 'mapsUrl', title: 'Link zur Karte (Google Maps)', type: 'url' }),
    defineField({ name: 'socialLinks', title: 'Social Media', type: 'array', of: [defineArrayMember({ type: 'object', fields: [
      defineField({ name: 'platform', title: 'Plattform', type: 'string', options: { list: ['Instagram', 'Facebook', 'TikTok', 'WhatsApp', 'Google'] } }),
      defineField({ name: 'url', title: 'Link', type: 'url' }),
    ], preview: { select: { title: 'platform', subtitle: 'url' } } })] }),
  ],
  preview: { prepare: () => ({ title: 'Einstellungen' }) },
})

export const announcement = defineType({
  name: 'announcement', title: 'Ankündigungsbanner', type: 'document',
  description: 'Der Balken ganz oben auf jeder Seite. Gut für «Heute geschlossen», «Neu: …» oder «Silvester ausgebucht».',
  fields: [
    defineField({ name: 'active', title: 'Banner anzeigen', type: 'boolean', initialValue: false }),
    defineField({ name: 'text', title: 'Text', type: 'string', validation: (r) => r.max(120).warning('Kurz halten: maximal 120 Zeichen.') }),
    defineField({ name: 'link', title: 'Link (optional)', type: 'cta' }),
    defineField({ name: 'showFrom', title: 'Anzeigen ab (optional)', type: 'datetime' }),
    defineField({ name: 'showUntil', title: 'Automatisch ausblenden ab (optional)', type: 'datetime' }),
  ],
  preview: { select: { title: 'text', active: 'active' }, prepare: ({ title, active }) => ({ title: title || 'Ankündigungsbanner', subtitle: active ? 'Wird angezeigt' : 'Ausgeschaltet' }) },
})

export const openingHours = defineType({
  name: 'openingHours', title: 'Öffnungszeiten', type: 'document',
  description: 'Daraus berechnet die Seite «Jetzt offen · bis 23:00». Bitte gleich halten wie im Google-Unternehmensprofil.',
  fields: [
    defineField({
      name: 'regular', title: 'Reguläre Zeiten', type: 'array',
      of: [defineArrayMember({ type: 'object', name: 'dayHours', fields: [
        defineField({ name: 'day', title: 'Tag', type: 'number', options: { list: WEEKDAYS } }),
        defineField({ name: 'closed', title: 'Geschlossen', type: 'boolean', initialValue: false }),
        defineField({ name: 'slots', title: 'Zeiten', type: 'array', hidden: ({ parent }) => parent?.closed, of: [defineArrayMember({ type: 'object', fields: [
          defineField({ name: 'open', title: 'Von', type: 'string', validation: timeRule }),
          defineField({ name: 'close', title: 'Bis', type: 'string', description: 'Mitternacht = 24:00', validation: timeRule }),
        ], preview: { select: { o: 'open', c: 'close' }, prepare: ({ o, c }) => ({ title: `${o || '?'} – ${c || '?'}` }) } })] }),
      ], preview: { select: { day: 'day', closed: 'closed', slots: 'slots' }, prepare: ({ day, closed, slots }) => ({
        title: WEEKDAYS.find((w) => w.value === day)?.title || 'Tag wählen',
        subtitle: closed ? 'geschlossen' : (slots || []).map((s: any) => `${s.open}–${s.close}`).join(', '),
      }) } })],
      validation: (r) => r.max(7),
    }),
    defineField({
      name: 'exceptions', title: 'Ausnahmen', type: 'array', description: 'Feiertage, Ferien, private Anlässe.',
      of: [defineArrayMember({ type: 'object', fields: [
        defineField({ name: 'label', title: 'Anlass', type: 'string' }),
        defineField({ name: 'date', title: 'Datum', type: 'string', description: 'z.B. 24.12. oder 20.–27.7.' }),
        defineField({ name: 'note', title: 'Hinweis', type: 'string', description: 'z.B. geschlossen, offen bis 02:00' }),
      ], preview: { select: { title: 'label', d: 'date', n: 'note' }, prepare: ({ title, d, n }) => ({ title, subtitle: `${d || ''} ${n || ''}` }) } })],
    }),
  ],
  preview: { prepare: () => ({ title: 'Öffnungszeiten' }) },
})

export const homePage = defineType({
  name: 'homePage', title: 'Startseite', type: 'document',
  groups: [{ name: 'hero', title: 'Hero', default: true }, { name: 'retro', title: 'Kacheln & Karte' }, { name: 'more', title: 'Galerie & Feiern' }],
  fields: [
    defineField({ name: 'heroDay', title: 'Hero tagsüber', type: 'hero', group: 'hero', description: 'Sehen Besucher bis 17 Uhr.' }),
    defineField({ name: 'heroNight', title: 'Hero ab 17 Uhr', type: 'hero', group: 'hero', description: 'Ab 17 Uhr wechselt die Startseite automatisch auf diese Abend-Version.' }),
    defineField({ name: 'pillars', title: 'Vier Kacheln «Ein Ort, vier Gründe»', type: 'array', group: 'retro', validation: (r) => r.length(4).error('Es sind immer genau vier Kacheln.'),
      of: [defineArrayMember({ type: 'object', fields: [
        defineField({ name: 'title', title: 'Titel', type: 'string' }),
        defineField({ name: 'text', title: 'Text', type: 'text', rows: 2, validation: (r) => r.max(140) }),
        defineField({ name: 'image', title: 'Bild', type: 'imageWithAlt' }),
      ], preview: { select: { title: 'title', media: 'image' } } })] }),
    defineField({ name: 'menuHighlights', title: 'Lieblinge aus der Karte', type: 'array', group: 'retro', validation: (r) => r.max(8),
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'menuItem' }] })] }),
    defineField({ name: 'menuPdf', title: 'Ganze Karte als PDF', type: 'file', group: 'retro', options: { accept: 'application/pdf' } }),
    defineField({ name: 'gallery', title: 'Galerie', type: 'array', group: 'more', description: 'Bis zu 5 Bilder. Das erste wird gross gezeigt.', validation: (r) => r.max(5),
      of: [defineArrayMember({ type: 'imageWithAlt' })], options: { layout: 'grid' } }),
    defineField({ name: 'feiernTeaser', title: 'Feiern im Retro', type: 'object', group: 'more', fields: [
      defineField({ name: 'title', title: 'Titel', type: 'string' }),
      defineField({ name: 'text', title: 'Text', type: 'text', rows: 3 }),
      defineField({ name: 'image', title: 'Bild', type: 'imageWithAlt' }),
      defineField({ name: 'facts', title: 'Stichworte', type: 'array', of: [defineArrayMember({ type: 'string' })], description: 'z.B. «bis 60 Personen», «Apéro-Pakete»' }),
    ] }),
  ],
  preview: { prepare: () => ({ title: 'Startseite' }) },
})
