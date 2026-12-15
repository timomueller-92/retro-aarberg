// Beispieldaten: werden verwendet, solange keine Sanity-Projekt-ID gesetzt ist.
// So lässt sich die Seite ohne Konten bauen und testen.
import type { SiteData } from './types';
import { DAY, isoDate, today0 } from './events';

const nextWd = (wd: number, plus = 0) => { const d = new Date(today0().getTime() + plus * DAY); while (d.getDay() !== wd) d.setDate(d.getDate() + 1); return isoDate(d); };
const img = (file: string, alt: string) => ({ src: `/img/${file}`, alt });

export function sampleData(): SiteData {
  return {
    settings: {
      title: 'Retro Café Bar', phone: '032 392 33 33', email: 'info@retroaarberg.ch',
      street: 'Bahnhofstrasse 19', zip: '3270', city: 'Aarberg',
      directions: '2 Minuten zu Fuss vom Bahnhof Aarberg',
      mapsUrl: 'https://maps.google.com/?q=Retro+Caf%C3%A9+Bar+Bahnhofstrasse+19+3270+Aarberg',
      social: [{ platform: 'Instagram', url: 'https://instagram.com/' }, { platform: 'Facebook', url: 'https://facebook.com/' }],
    },
    announcement: { active: true, text: 'Neu: Yoga & Brunch jeden Sonntag.', linkLabel: 'Platz reservieren', linkHref: '/events/yoga-brunch', showFrom: null, showUntil: null },
    heroDay: { headline: 'Vom ersten Kaffee bis zum *letzten Dart.*', subline: 'Café, Bar und Treffpunkt an der Bahnhofstrasse in Aarberg. Brunch am Wochenende, Drinks und Sport live jeden Abend.', sticker: 'Brunch Sa & So', image: img('hero-tag.jpg', 'Zwei pinke Cocktails und die Retro-Karte im Sonnenlicht auf einem Holztisch') },
    heroNight: { headline: 'Heute Abend: *Seite B.*', subline: 'Cocktails, Dart, Billard und das Spiel auf dem grossen Screen. Komm vorbei, auch spontan.', sticker: 'Sport live', image: img('hero-abend.jpg', 'Die Bar am Abend: Messing-Zapfhahn unter hängenden Pflanzen und warmen Lampen') },
    pillars: [
      { title: 'Café & Brunch', text: 'Flat White, Matcha und Brunch à la carte am Wochenende.', image: null },
      { title: 'Bar & Cocktails', text: 'Klassiker, Apéro und ein paar eigene Signature-Drinks.', image: img('cocktails.jpg', 'Zwei Cocktails auf Retro-Bierdeckeln') },
      { title: 'Dart & Billard', text: 'Zwei Dartscheiben, ein Billardtisch. Einfach fragen.', image: img('billard.jpg', 'Billardtisch mit Kugeln, im Hintergrund ein Spieler mit Queue') },
      { title: 'Sport live', text: 'Die grossen Spiele auf dem Screen, mit Ton.', image: img('sport.jpg', 'Gäste schauen Fussball auf der Grossleinwand') },
    ],
    menuHighlights: [
      { name: 'Flat White', description: 'Doppelter Espresso, samtige Milch.', price: 5.2, tags: [] },
      { name: 'Iced Matcha Latte', description: 'Ceremonial Matcha, Hafermilch, Eis.', price: 6.8, tags: ['vegan'] },
      { name: 'Retro Spritz', description: 'Unser Haus-Spritz mit Blutorange.', price: 13.5, tags: ['Signature'] },
      { name: 'Espresso Martini', description: 'Vodka, frischer Espresso, Kaffeelikör.', price: 16, tags: [] },
      { name: 'Brunch-Teller', description: 'Rührei, Zopf, Käse, Speck, Früchte. Sa & So bis 14 Uhr.', price: 24, tags: [] },
      { name: 'Ginger Mule ohne', description: 'Ingwer, Limette, Gurke, Soda.', price: 9, tags: ['alkoholfrei'] },
    ],
    menuPdf: null,
    gallery: [
      img('terrasse.jpg', 'Überdachte Terrasse mit Lichterketten und Lounge-Sesseln'),
      img('zapfhahn.jpg', 'Zapfhähne unter Kugellampen und Pflanzen'),
      img('espresso-martini.jpg', 'Espresso Martini auf dem Billardtisch'),
      img('vinyl-zeitungen.jpg', 'Zeitungshalter aus alten Schallplatten'),
      img('cocktails-tisch.jpg', 'Cocktails und Karte im Abendlicht'),
    ],
    feiern: { title: 'Euer Anlass, unsere Bar', text: 'Geburtstag, Firmenapéro oder Weihnachtsessen: Wir richten das Retro für euch ein, mit Drinks, Apéro und auf Wunsch exklusiv.', image: img('service.jpg', 'Bedienung im Retro-Shirt serviert zwei Cocktails an der Bar'), facts: ['bis 60 Personen', 'Apéro-Pakete', 'Exklusivmiete möglich'] },
    openingHours: {
      regular: { 1: [['16:00', '23:00']], 2: [['16:00', '23:00']], 3: [['16:00', '23:00']], 4: [['16:00', '23:00']], 5: [['14:00', '24:00']], 6: [['09:00', '24:00']], 0: [['09:00', '19:00']] },
      exceptions: [{ label: 'Heiligabend', date: '24.12.', note: 'geschlossen' }, { label: 'Silvester', date: '31.12.', note: 'offen bis 02:00, mit DJ' }],
    },
    categories: { Quiz: 'var(--senf)', Brunch: 'var(--rose)', Musik: 'var(--orange)', 'Apéro': 'var(--salbei)', Spezial: 'var(--sand)' },
    events: [
      { slug: 'pub-quiz', title: 'Pub Quiz', category: 'Quiz', image: null, featured: true, time: '20:00', durationH: 2.5, recurrence: { type: 'weekly', weekday: 4 },
        teaser: 'Sechs Runden, Teams bis 5 Personen. Die Gewinner trinken die nächste Runde gratis.',
        bodyHtml: '<p>Jeden Donnerstag stellen wir sechs Runden zu Allgemeinwissen, Musik, Sport und einer Bilderrunde. Ihr spielt in Teams bis fünf Personen, Einzelspieler finden vor Ort meist ein Team.</p><p>Startet um 20 Uhr, kommt am besten um 19:30 für einen guten Tisch.</p>',
        bullets: ['Teams bis 5 Personen', 'Anmeldung empfohlen, spontan geht oft auch', 'Preise für die Top 3'], price: 'CHF 10 pro Person', registration: { label: 'Team anmelden', capacity: 40 } },
      { slug: 'yoga-brunch', title: 'Yoga & Brunch', category: 'Brunch', image: null, featured: false, time: '09:30', durationH: 2.5, recurrence: { type: 'weekly', weekday: 0 },
        teaser: 'Eine Stunde Yoga, danach Brunch à la carte. Matten sind da.', bodyHtml: '<p>Sanftes Vinyasa für alle Levels, danach setzt ihr euch an den Brunch-Tisch. Die Plätze sind begrenzt, deshalb bitte reservieren.</p>',
        bullets: ['Matten vorhanden', 'Max. 14 Personen'], price: 'CHF 39 inkl. Brunch', registration: { label: 'Platz reservieren', capacity: 14 } },
      { slug: 'dart-abend', title: 'Dart-Abend', category: 'Spezial', image: null, featured: false, time: '19:30', durationH: 3.5, recurrence: { type: 'monthly', weekday: 5, nth: 1 },
        teaser: 'Offenes Turnier für alle Levels. Einfach vorbeikommen und einschreiben.', bodyHtml: '<p>Jeden ersten Freitag im Monat: 501, Double-Out, Gruppenphase und K.-o.-Runde. Wer noch nie gespielt hat, bekommt eine kurze Einführung.</p>',
        bullets: [], price: 'Gratis', registration: null },
      { slug: 'afterwork-apero', title: 'Afterwork Apéro', category: 'Apéro', image: img('cocktails-tisch.jpg', 'Cocktails und Karte'), featured: false, time: '17:00', durationH: 2, recurrence: { type: 'weekly', weekday: 3 },
        teaser: 'Zwei Spritz zum Preis von einem, bis 19 Uhr.', bodyHtml: '<p>Mittwochs ab 17 Uhr: Feierabend im Retro mit Apéro-Plättli und Spritz zum halben Preis bis 19 Uhr.</p>',
        bullets: [], price: 'Ohne Anmeldung', registration: null },
      { slug: 'weihnachts-quiz-2026-12-17', title: 'Weihnachts-Quiz', category: 'Quiz', image: null, featured: false, time: '20:00', durationH: 2.5, recurrence: { type: 'once', date: '2026-12-17' },
        teaser: 'Die Spezialausgabe mit Glühwein und Weihnachtsrunde.', bodyHtml: '<p>Unser Pub Quiz in der Festtagsausgabe: eine Runde nur zu Weihnachtsfilmen, Glühwein inklusive.</p>',
        bullets: [], price: 'CHF 15 inkl. Glühwein', registration: { label: 'Team anmelden', capacity: 40 } },
      { slug: 'silvester-im-retro-2026-12-31', title: 'Silvester im Retro', category: 'Musik', image: img('zapfhahn.jpg', 'Zapfhähne der Bar'), featured: true, time: '21:00', durationH: 5, recurrence: { type: 'once', date: '2026-12-31' },
        teaser: 'DJ, Mitternachts-Apéro und offen bis 02:00.', bodyHtml: '<p>Wir feiern ins neue Jahr: ab 21 Uhr DJ, um Mitternacht gibt\'s Prosecco aufs Haus.</p>',
        bullets: [], price: 'CHF 20 inkl. Mitternachts-Apéro', registration: { label: 'Tisch reservieren', capacity: 60 } },
      { slug: 'halloween-party-2026-10-31', title: 'Halloween Party', category: 'Musik', image: null, featured: false, time: '21:00', durationH: 5, recurrence: { type: 'once', date: '2026-10-31' },
        teaser: 'Kostüme, Kürbis-Drinks und DJ bis spät.', bodyHtml: '<p>Unsere erste Halloween Party: Danke an alle, die verkleidet gekommen sind.</p>',
        bullets: [], price: 'Eintritt frei', registration: null },
    ],
    sport: [
      { match: 'BSC Young Boys – FC Basel', competition: 'Super League', start: `${nextWd(6)}T18:00:00`, highlight: true },
      { match: 'SC Bern – EHC Biel', competition: 'National League', start: `${nextWd(2)}T19:45:00`, highlight: false },
      { match: 'Abfahrt Männer', competition: 'Ski-Weltcup', start: `${nextWd(6)}T11:30:00`, highlight: false },
      { match: 'Champions League Abend', competition: 'Champions League', start: `${nextWd(3)}T21:00:00`, highlight: true },
    ],
    legal: {
      impressum: { title: 'Impressum', bodyHtml: '<p><strong>Retro Café Bar</strong><br>Bahnhofstrasse 19<br>3270 Aarberg</p><p>Inhaberin, Rechtsform und UID-Nummer folgen.</p><p>E-Mail: info@retroaarberg.ch<br>Telefon: 032 392 33 33</p>' },
      datenschutz: { title: 'Datenschutzerklärung', bodyHtml: '<p>Platzhalter. Die Datenschutzerklärung (revDSG) folgt, inklusive Abschnitt «Event-Anmeldungen»: Zweck, Speicherort Schweiz (Hostpoint), automatische Löschung 60 Tage nach dem Event.</p>' },
    },
  };
}
