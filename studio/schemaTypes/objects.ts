import { defineField, defineType } from 'sanity'

/** Bild mit Pflicht-Beschreibung (für Screenreader und Google) */
export const imageWithAlt = defineType({
  name: 'imageWithAlt',
  title: 'Bild',
  type: 'image',
  options: { hotspot: true },
  fields: [
    defineField({
      name: 'alt',
      title: 'Bildbeschreibung',
      type: 'string',
      description: 'Kurz beschreiben, was zu sehen ist, z.B. «Zwei Cocktails auf der Bar». Hilft blinden Menschen und Google.',
      validation: (r) => r.required().error('Bitte das Bild kurz beschreiben.'),
    }),
  ],
})

export const cta = defineType({
  name: 'cta',
  title: 'Link',
  type: 'object',
  fields: [
    defineField({ name: 'label', title: 'Text', type: 'string' }),
    defineField({
      name: 'type', title: 'Art', type: 'string', initialValue: 'intern',
      options: { list: [{ title: 'Seite auf retroaarberg.ch', value: 'intern' }, { title: 'Andere Webseite', value: 'extern' }, { title: 'Telefon', value: 'telefon' }, { title: 'E-Mail', value: 'email' }], layout: 'radio', direction: 'horizontal' },
    }),
    defineField({ name: 'target', title: 'Ziel', type: 'string', description: 'z.B. /events/pub-quiz, https://…, 032 392 33 33 oder info@retroaarberg.ch' }),
  ],
})

export const hero = defineType({
  name: 'hero',
  title: 'Hero',
  type: 'object',
  fields: [
    defineField({ name: 'headline', title: 'Titel', type: 'string', description: 'Text zwischen *Sternchen* erscheint kursiv und farbig.', validation: (r) => r.required().max(60) }),
    defineField({ name: 'subline', title: 'Untertitel', type: 'text', rows: 3, validation: (r) => r.max(180) }),
    defineField({ name: 'sticker', title: 'Sticker', type: 'string', description: 'Der runde Aufkleber auf dem Bild, z.B. «Brunch Sa & So».', validation: (r) => r.max(20) }),
    defineField({ name: 'image', title: 'Bild', type: 'imageWithAlt', description: 'Hochformat wirkt am besten, mindestens 1000 Pixel breit.' }),
  ],
})

export const WEEKDAYS = [
  { title: 'Montag', value: 1 }, { title: 'Dienstag', value: 2 }, { title: 'Mittwoch', value: 3 }, { title: 'Donnerstag', value: 4 },
  { title: 'Freitag', value: 5 }, { title: 'Samstag', value: 6 }, { title: 'Sonntag', value: 0 },
]
export const timeRule = (r: any) => r.regex(/^([01]\d|2[0-4]):[0-5]\d$/, { name: 'Uhrzeit' }).error('Bitte als HH:MM eingeben, z.B. 20:00')
