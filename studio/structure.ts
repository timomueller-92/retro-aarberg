import type { StructureResolver } from 'sanity/structure'
import { CalendarIcon } from '@sanity/icons/Calendar'
import { BulbOutlineIcon } from '@sanity/icons/BulbOutline'
import { ClockIcon } from '@sanity/icons/Clock'
import { HomeIcon } from '@sanity/icons/Home'
import { CogIcon } from '@sanity/icons/Cog'
import { DocumentTextIcon } from '@sanity/icons/DocumentText'
import { ActivityIcon } from '@sanity/icons/Activity'
import { TagIcon } from '@sanity/icons/Tag'
import { ListIcon } from '@sanity/icons/List'

const today = () => new Date().toISOString().slice(0, 10)
const singleton = (S: any, id: string, title: string, icon: any) =>
  S.listItem().title(title).id(id).icon(icon).child(S.document().schemaType(id).documentId(id).title(title))

export const structure: StructureResolver = (S) =>
  S.list().title('Retro Studio').items([
    S.listItem().title('Events').icon(CalendarIcon).child(
      S.list().title('Events').items([
        S.listItem().title('Kommende').icon(CalendarIcon).child(
          S.documentList().title('Kommende Events').schemaType('event').apiVersion('2026-01-01')
            .filter('_type == "event" && !(recurrence.type == "once" && recurrence.date < $today) && !(defined(recurrence.until) && recurrence.until < $today)')
            .params({ today: today() }).defaultOrdering([{ field: 'recurrence.date', direction: 'asc' }])),
        S.listItem().title('Beendet (vorbei oder pausiert)').icon(ClockIcon).child(
          S.documentList().title('Beendete Events').schemaType('event').apiVersion('2026-01-01')
            .filter('_type == "event" && ((recurrence.type == "once" && recurrence.date < $today) || (defined(recurrence.until) && recurrence.until < $today))')
            .params({ today: today() })),
        S.divider(),
        S.documentTypeListItem('eventCategory').title('Kategorien').icon(TagIcon),
      ])),
    S.documentTypeListItem('sportBroadcast').title('Sport-Programm').icon(ActivityIcon),
    S.divider(),
    singleton(S, 'announcement', 'Ankündigungsbanner', BulbOutlineIcon),
    singleton(S, 'openingHours', 'Öffnungszeiten', ClockIcon),
    S.listItem().title('Karte').icon(ListIcon).child(
      S.list().title('Karte').items([
        S.documentTypeListItem('menuItem').title('Einträge'),
        S.documentTypeListItem('menuCategory').title('Kategorien'),
      ])),
    S.divider(),
    singleton(S, 'homePage', 'Startseite', HomeIcon),
    S.divider(),
    singleton(S, 'siteSettings', 'Einstellungen', CogIcon),
    S.documentTypeListItem('legalPage').title('Impressum & Datenschutz').icon(DocumentTextIcon),
  ])
