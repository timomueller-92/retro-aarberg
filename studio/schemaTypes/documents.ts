import { defineArrayMember, defineField, defineType } from 'sanity'
import { WEEKDAYS, timeRule } from './objects'

/** Gleiche Regel wie auf der Webseite: wiederkehrend nur Name, einmalig Name + Datum */
export function slugify(s: string) {
  return s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[éèê]/g, 'e').replace(/[àâ]/g, 'a')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 96)
}

const COLORS = [
  { title: 'Senf', value: 'senf' }, { title: 'Rosé', value: 'rose' }, { title: 'Orange', value: 'orange' }, { title: 'Salbei', value: 'salbei' },
  { title: 'Flaschengrün', value: 'gruen' }, { title: 'Sand', value: 'sand' }, { title: 'Petrol', value: 'petrol' },
]
const NTH = [{ title: '1.', value: 1 }, { title: '2.', value: 2 }, { title: '3.', value: 3 }, { title: '4.', value: 4 }]

export const event = defineType({
  name: 'event', title: 'Event', type: 'document',
  description: 'Hier trägst du Quiz-Abende, Brunches, Partys und Specials ein.',
  groups: [{ name: 'main', title: 'Event', default: true }, { name: 'when', title: 'Wann' }, { name: 'reg', title: 'Anmeldung' }],
  fields: [
    defineField({ name: 'title', title: 'Titel', type: 'string', group: 'main', validation: (r) => r.required().error('Ein Titel ist nötig.') }),
    defineField({
      name: 'slug', title: 'Webadresse', type: 'slug', group: 'main',
      description: 'Klick auf «Generieren». Einmalige Events bekommen das Datum dazu, wiederkehrende nur den Namen. Nach dem ersten Veröffentlichen nicht mehr ändern, sonst funktionieren geteilte Links nicht mehr.',
      options: {
        source: (doc: any) => (doc.recurrence?.type === 'once' && doc.recurrence?.date ? `${doc.title}-${doc.recurrence.date}` : doc.title),
        slugify,
      },
      validation: (r) => r.required().error('Bitte die Webadresse generieren.'),
    }),
    defineField({ name: 'category', title: 'Kategorie', type: 'reference', to: [{ type: 'eventCategory' }], group: 'main', description: 'Bestimmt Farbe und Filter auf der Event-Seite.' }),
    defineField({ name: 'image', title: 'Bild oder Flyer', type: 'imageWithAlt', group: 'main', description: 'Erscheint in der Event-Liste, auf der Event-Seite und als Vorschaubild beim Teilen auf WhatsApp.' }),
    defineField({ name: 'teaser', title: 'Kurztext', type: 'text', rows: 2, group: 'main', description: 'Ein, zwei Sätze, die Lust machen. Erscheint in Listen und beim Teilen.', validation: (r) => r.required().max(160) }),
    defineField({ name: 'body', title: 'Beschreibung', type: 'array', group: 'main',
      of: [defineArrayMember({ type: 'block', styles: [{ title: 'Normal', value: 'normal' }], lists: [{ title: 'Liste', value: 'bullet' }], marks: { decorators: [{ title: 'Fett', value: 'strong' }] } })] }),
    defineField({ name: 'bullets', title: 'Stichpunkte', type: 'array', group: 'main', of: [defineArrayMember({ type: 'string' })], description: 'Optional, z.B. «Teams bis 5 Personen».' }),
    defineField({ name: 'price', title: 'Preis', type: 'string', group: 'main', description: 'z.B. «Gratis» oder «CHF 15 inkl. Drink»' }),
    defineField({ name: 'featured', title: 'Auf der Startseite hervorheben', type: 'boolean', group: 'main', initialValue: false }),

    defineField({
      name: 'recurrence', title: 'Wiederholung', type: 'object', group: 'when',
      fields: [
        defineField({ name: 'type', title: 'Wie oft?', type: 'string', initialValue: 'once', options: { list: [{ title: 'Einmalig', value: 'once' }, { title: 'Jede Woche', value: 'weekly' }, { title: 'Jeden Monat', value: 'monthly' }], layout: 'radio', direction: 'horizontal' } }),
        defineField({ name: 'date', title: 'Datum', type: 'date', hidden: ({ parent }) => parent?.type !== 'once', options: { dateFormat: 'DD.MM.YYYY' },
          validation: (r) => r.custom((v, ctx: any) => (ctx.parent?.type === 'once' && !v ? 'Bitte ein Datum wählen.' : true)) }),
        defineField({ name: 'nth', title: 'Jeden …', type: 'number', hidden: ({ parent }) => parent?.type !== 'monthly', options: { list: NTH, layout: 'radio', direction: 'horizontal' } }),
        defineField({ name: 'weekday', title: 'Wochentag', type: 'number', hidden: ({ parent }) => parent?.type === 'once', options: { list: WEEKDAYS } }),
        defineField({ name: 'until', title: 'Läuft bis (optional)', type: 'date', hidden: ({ parent }) => parent?.type === 'once', options: { dateFormat: 'DD.MM.YYYY' },
          description: 'Leer lassen, wenn es ohne Ende weiterläuft. Danach zeigt die Event-Seite «Aktuell keine Termine geplant», der Link bleibt gültig.' }),
      ],
    }),
    defineField({ name: 'time', title: 'Beginn', type: 'string', group: 'when', initialValue: '20:00', description: 'Format HH:MM', validation: (r) => timeRule(r.required()) }),
    defineField({ name: 'durationH', title: 'Dauer in Stunden', type: 'number', group: 'when', initialValue: 3, description: 'Danach verschwindet der Termin automatisch aus «Kommende».' }),

    defineField({
      name: 'registration', title: 'Anmeldung', type: 'object', group: 'reg',
      description: 'Gäste füllen auf der Event-Seite ein kurzes Formular aus. Die Liste findest du links unter «Anmeldungen».',
      fields: [
        defineField({ name: 'enabled', title: 'Anmeldung über die Webseite', type: 'boolean', initialValue: false }),
        defineField({ name: 'label', title: 'Button-Text', type: 'string', initialValue: 'Anmelden', hidden: ({ parent }) => !parent?.enabled }),
        defineField({ name: 'capacity', title: 'Max. Plätze pro Termin', type: 'number', hidden: ({ parent }) => !parent?.enabled, description: 'Leer lassen für unbeschränkt. Danach steht «Ausgebucht».' }),
      ],
    }),
  ],
  orderings: [{ title: 'Datum', name: 'date', by: [{ field: 'recurrence.date', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', type: 'recurrence.type', date: 'recurrence.date', wd: 'recurrence.weekday', time: 'time', media: 'image', cat: 'category.title' },
    prepare: ({ title, type, date, wd, time, media, cat }) => {
      const day = WEEKDAYS.find((w) => w.value === wd)?.title
      const when = type === 'weekly' ? `Jeden ${day}` : type === 'monthly' ? `Monatlich, ${day}` : date ? date.split('-').reverse().join('.') : 'Datum fehlt'
      return { title, subtitle: `${when} · ${time || ''}${cat ? ' · ' + cat : ''}`, media }
    },
  },
})

export const eventCategory = defineType({
  name: 'eventCategory', title: 'Event-Kategorie', type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'color', title: 'Farbe', type: 'string', options: { list: COLORS, layout: 'radio', direction: 'horizontal' }, initialValue: 'senf' }),
  ],
})

export const sportBroadcast = defineType({
  name: 'sportBroadcast', title: 'Sport-Übertragung', type: 'document',
  description: 'Spiele verschwinden 3 Stunden nach Anpfiff automatisch von der Seite.',
  fields: [
    defineField({ name: 'match', title: 'Spiel', type: 'string', description: 'z.B. «YB – FC Basel»', validation: (r) => r.required() }),
    defineField({ name: 'competition', title: 'Wettbewerb', type: 'string', options: { list: ['Super League', 'Champions League', 'National League', 'NHL', 'Ski-Weltcup', 'WM / EM', 'Andere'] } }),
    defineField({ name: 'start', title: 'Anpfiff', type: 'datetime', options: { dateFormat: 'DD.MM.YYYY', timeFormat: 'HH:mm', timeStep: 15 }, validation: (r) => r.required() }),
    defineField({ name: 'highlight', title: 'Auf der Grossleinwand (wird hervorgehoben)', type: 'boolean', initialValue: false }),
  ],
  orderings: [{ title: 'Anpfiff', name: 'start', by: [{ field: 'start', direction: 'asc' }] }],
  preview: { select: { title: 'match', start: 'start', c: 'competition' }, prepare: ({ title, start, c }) => ({ title, subtitle: `${start ? new Date(start).toLocaleString('de-CH', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''} · ${c || ''}` }) },
})

export const menuCategory = defineType({
  name: 'menuCategory', title: 'Karten-Kategorie', type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'order', title: 'Reihenfolge', type: 'number' }),
    defineField({ name: 'serviceTime', title: 'Servierzeit (optional)', type: 'string', description: 'z.B. «Brunch Sa & So 09:00–14:00»' }),
  ],
})

export const menuItem = defineType({
  name: 'menuItem', title: 'Karten-Eintrag', type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'category', title: 'Kategorie', type: 'reference', to: [{ type: 'menuCategory' }] }),
    defineField({ name: 'description', title: 'Beschreibung', type: 'string' }),
    defineField({ name: 'price', title: 'Preis (CHF)', type: 'number', validation: (r) => r.min(0) }),
    defineField({ name: 'priceNote', title: 'Preis-Hinweis', type: 'string', description: 'z.B. «2 dl / 5 dl»' }),
    defineField({ name: 'tags', title: 'Merkmale', type: 'array', of: [defineArrayMember({ type: 'string' })], options: { list: ['vegan', 'alkoholfrei', 'Signature', 'neu'] } }),
    defineField({ name: 'available', title: 'Verfügbar', type: 'boolean', initialValue: true }),
  ],
  preview: { select: { title: 'name', price: 'price', cat: 'category.title' }, prepare: ({ title, price, cat }) => ({ title, subtitle: `${cat || ''}${price != null ? ' · CHF ' + Number(price).toFixed(2) : ''}` }) },
})

export const legalPage = defineType({
  name: 'legalPage', title: 'Rechtliches', type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Titel', type: 'string' }),
    defineField({ name: 'slug', title: 'Webadresse', type: 'slug', description: '«impressum» oder «datenschutz»', options: { source: 'title', slugify } }),
    defineField({ name: 'body', title: 'Text', type: 'array', of: [defineArrayMember({ type: 'block' })] }),
  ],
})
