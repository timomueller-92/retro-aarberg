# Retro Café Bar Aarberg – Webseite

Astro (statisch) + Sanity Studio + PHP-API für Event-Anmeldungen. Hosting: Hostpoint Smart. Build und Upload: GitHub Actions.

```
web/        Webseite (Astro). Ohne Sanity-Projekt-ID laufen Beispieldaten.
  public/api/   PHP: Anmeldung, freie Plätze, Listen fürs Studio, Cronjob-Script
studio/     Sanity Studio (deutsch) mit Tool «Anmeldungen»
server/     schema.sql (MariaDB) und retro-config.sample.php
.github/workflows/deploy.yml   Build + SFTP-Upload zu Hostpoint
```

## Lokal arbeiten
```bash
cd web && npm install && npm run dev        # http://localhost:4321 (Beispieldaten)
cd studio && npm install && npm run dev     # http://localhost:3333 (braucht .env mit Projekt-ID)
```

## Einrichtung – Schritt für Schritt

### 1. GitHub
- Privates Repository anlegen (z.B. `retroaarberg`) und diesen Ordner hochladen (`git init`, `git add .`, `git commit`, `git push`).

### 2. Sanity
1. sanity.io/manage → neue **Organisation «Retro Café Bar»** → darin Projekt «Retro» anlegen (Free-Plan), Dataset `production` (öffentlich).
2. `studio/.env.example` nach `studio/.env` kopieren, Projekt-ID eintragen, `SANITY_STUDIO_API_URL` auf die Testadresse setzen (z.B. `https://retro.deine-domain.ch/api`).
3. `cd studio && npx sanity login && npm run deploy` → Studio unter **https://retroaarberg.sanity.studio**.
4. Im Studio einmal öffnen und speichern: Einstellungen, Öffnungszeiten (7 Tage), Startseite, Ankündigungsbanner; Event-Kategorien anlegen (Quiz, Brunch, Musik, Apéro, Spezial).
5. Larissa einladen (Projekt → Members). Im Free-Plan gibt es nur Administrator und Viewer → **Administrator**.

### 3. Hostpoint (Smart-Webhosting)
Ausführliche Anleitung mit allen Klicks: [docs/hostpoint-einrichtung.md](docs/hostpoint-einrichtung.md)

1. Control Panel → Website/Subdomain für die Testphase anlegen, eigener Webordner, z.B. `www/retroaarberg/`.
2. **SSH-Zugang aktivieren** (Erweitert → SSH-Zugang). SFTP geht nur mit dem Haupt-FTP-Konto auf Port 22.
3. **MariaDB-Datenbank** anlegen, `server/schema.sql` einspielen (phpMyAdmin).
4. `server/retro-config.sample.php` als **`retro-config.php` eine Ebene über dem Webordner** ablegen (nie in den Webordner, nie ins Repo) und ausfüllen. Zugangscode erzeugen: `php -r "echo bin2hex(random_bytes(32));"`
5. **Cronjob** täglich: `php /home/<konto>/www/retroaarberg/api/_cleanup.php` (löscht Anmeldungen 60 Tage nach dem Event).
6. Postfach anlegen, das als Absender der Bestätigungsmails dient (`mail.from` in der Config).

### 4. GitHub Actions (Repo → Settings → Secrets and variables → Actions)
| Name | Art | Wert |
|---|---|---|
| `SANITY_PROJECT_ID` | Secret | Projekt-ID aus Sanity |
| `SFTP_HOST` | Secret | SSH-Host aus dem Hostpoint Control Panel |
| `SFTP_USER` | Secret | Haupt-FTP-Benutzer |
| `SFTP_PASSWORD` | Secret | Passwort des Hosting-Hauptkontos |
| `SFTP_PATH` | Variable | Webordner auf dem Server, z.B. `www/retroaarberg` |
| `PUBLIC_SITE_URL` | Variable | Testphase: `https://retro.deine-domain.ch`, später `https://retroaarberg.ch` |
| `NOINDEX` | Variable | `true` während der Testphase, danach löschen |

Danach: Actions → «Build & Deploy» → *Run workflow*. Der erste Lauf baut und lädt hoch.

### 5. Veröffentlichen in Sanity → Seite neu bauen
GitHub → Settings → Developer settings → **Fine-grained token** nur für dieses Repo, Berechtigung *Contents: Read and write*.
sanity.io/manage → API → **Webhooks** → neu:
- URL: `https://api.github.com/repos/<OWNER>/retroaarberg/dispatches`, Methode POST
- Dataset `production`, Trigger: Create, Update, Delete, Filter leer
- Projection: `{"event_type": "sanity-publish"}`
- Headers: `Authorization: Bearer <token>`, `Accept: application/vnd.github+json`

Ab jetzt: Larissa klickt «Veröffentlichen» → nach ca. 1–2 Minuten ist die Änderung live.

## Wie die Seite funktioniert
- **Statisch:** Astro baut HTML aus den Sanity-Daten (`web/src/lib/sanity.ts`). Zeitabhängiges macht der Browser (`web/src/scripts/site.ts`): Live-Status «Jetzt offen», Tag/Abend-Hero ab 17 Uhr, vergangene Events und Spiele ausblenden, Banner-Zeitfenster.
- **Täglicher Build** um ca. 04:30 räumt Vergangenes auch aus dem HTML, aus Sitemap und JSON-LD.
- **Events:** wiederkehrend (jede Woche / jeden n-ten Wochentag im Monat, optional «läuft bis») oder einmalig. Webadresse: wiederkehrend `/events/pub-quiz`, einmalig `/events/live-jazz-2026-12-17`.
- **Anmeldungen** liegen **nicht** in Sanity (öffentliches Dataset), sondern in MariaDB auf Hostpoint. `web/public/api/events.json` (beim Build erzeugt) sagt der API, welche Termine und Plätze es gibt. Löschung nach 60 Tagen per Cronjob und bei jedem Abruf im Studio.
- **Kalender-Abo** für Stammgäste: `/events.ics`.

## Noch offen
- Vorschau mit Entwürfen im Studio (separate Astro-Instanz im Server-Modus auf Netlify/Vercel)
- Seiten /feiern und /karte, frei erstellbare Seiten aus Bausteinen
- Spam-Schutz Cloudflare Turnstile (in der API vorbereitet: `turnstile_secret`)
- Echte Texte für Impressum und Datenschutz, Foto Eingang
- 301-Weiterleitungen von der alten Seite in `web/public/.htaccess`
