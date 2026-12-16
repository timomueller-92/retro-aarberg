# Hostpoint einrichten – Schritt für Schritt

Stand: 16. Dezember 2026 · Für: Hostpoint Smart-Webhosting (Timos Konto) · Dauer: ca. 45 Minuten

Ziel: Die neue Seite läuft auf einer **Testadresse** bei Hostpoint, mit Datenbank für die Anmeldungen. Nach dem Domain-Transfer hängen wir retroaarberg.ch an genau denselben Ordner. Dann muss nichts kopiert werden.

In dieser Anleitung stehen drei Platzhalter. Ersetze sie überall durch deine Werte:

| Platzhalter | Was es ist | Wo du es findest |
|---|---|---|
| `KONTO` | Benutzername des Webhostings (nicht die Hostpoint ID) | Control Panel → Webhosting öffnen → Übersicht |
| `SERVER` | Servername, z.B. `sl123.web.hostpoint.ch` | Control Panel → «Services», Serverübersicht |
| `TEST` | Testadresse, z.B. `retro.deine-domain.ch` | legst du in Schritt 1 fest |

---

## Schritt 1 – Testadresse und Webordner anlegen

1. https://admin.hostpoint.ch öffnen und mit der Hostpoint ID anmelden.
2. Bei «Services» das Webhosting mit **«Öffnen»** auswählen. Links erscheint das Menü des Webhostings.
3. Links **«Websites»** → blauer Knopf **«Website erstellen»**.
4. Bei «Domain wählen oder eingeben»:
   - **Variante A (empfohlen):** Du hast eine eigene Domain im selben Hosting. Gib als Präfix `retro` ein und wähle deine Domain → `retro.deine-domain.ch`.
     Wenn die DNS dieser Domain nicht bei Hostpoint liegt, musst du dort noch einen Eintrag auf Hostpoint setzen (das Control Panel zeigt dir, welchen).
   - **Variante B:** Keine Domain im Hosting → die Testadresse `KONTO.myhostpoint.ch` verwenden. Falls sie fehlt, beim Hostpoint-Support anfragen.
5. Standardeinstellung: **«Apache mit PHP»**. Nicht Nginx, weil die Seite `.htaccess`-Dateien braucht (HTTPS-Weiterleitung, Schutz der API).
6. Zielverzeichnis: **`www/retroaarberg`**. Auf dem Server heisst das dann `/home/KONTO/www/retroaarberg`.
7. «Website erstellen» klicken.
8. In den Einstellungen der neuen Website:
   - **PHP-Version:** die neueste 8.x wählen, mindestens 8.1. Die API läuft mit älteren Versionen nicht.
   - **SSL-Zertifikat (Let's Encrypt)** aktivieren. Die Seite leitet alles auf `https://` um, ohne Zertifikat geht sie also nicht auf.

## Schritt 2 – SSH aktivieren (nötig für den automatischen Upload)

1. Links **«Erweitert» → «SSH-Zugang»** → aktivieren. Als Shell `bash` lassen.
2. Notieren: `SERVER`, `KONTO` und das Passwort des Hosting-Hauptkontos.
   GitHub lädt die Seite per SFTP hoch. Das geht bei Hostpoint nur mit dem **Hauptkonto** und Port 22, nicht mit zusätzlichen FTP-Benutzern.
3. Optional testen, im Terminal (Mac) oder in der Eingabeaufforderung (Windows 11):
   ```
   ssh KONTO@SERVER
   pwd          # sollte /home/KONTO zeigen
   ls www       # sollte den Ordner retroaarberg zeigen
   ```

## Schritt 3 – Datenbank für die Anmeldungen

1. Links **«Datenbanken»** → neue Datenbank anlegen (MariaDB/MySQL). Name zum Beispiel `retro`. Hostpoint setzt eventuell den Kontonamen davor, z.B. `KONTO_retro`. Den angezeigten **vollen Namen** notieren.
2. Links **«Datenbankbenutzer»** → neuen Benutzer anlegen:
   - starkes Passwort, z.B. aus dem Passwortmanager
   - Rechte auf die eben angelegte Datenbank geben
   - Benutzername und Passwort notieren
3. **Tabelle anlegen:** Im Control Panel **phpMyAdmin** öffnen, links die Datenbank anklicken.
   - Reiter **«Importieren»** → Datei `server/schema.sql` wählen → «OK».
     Die Datei bekommst du auf GitHub: https://github.com/timomueller-92/retro-aarberg/blob/main/server/schema.sql → Knopf «Download raw file».
   - Oder: Reiter **«SQL»**, den Inhalt der Datei hineinkopieren, «OK».
4. Kontrolle: Links unter der Datenbank steht jetzt die Tabelle **`registrations`**.
5. Der Datenbank-Host für die Konfiguration ist `KONTO.mysql.db.hostpoint.ch`.

## Schritt 4 – E-Mail-Absender für die Bestätigungen

Die API verschickt bei jeder Anmeldung zwei Mails: eine Bestätigung an den Gast und eine Benachrichtigung an euch.
Adressen auf `@retroaarberg.ch` gehen erst nach dem Domain-Transfer. Für die Testphase:

- **Absender (`from`):** eine Adresse auf einer Domain, deren E-Mail bei Hostpoint liegt, z.B. ein Postfach `retro@deine-domain.ch`. Falls es noch kein Postfach gibt: links **«E-Mail»** → Adresse anlegen.
  Mit einer fremden Absenderdomain landen die Mails oft im Spam.
- **Benachrichtigung (`notify`):** deine eigene Adresse. In der Testphase gehen die Anmeldungen also nur an dich.

## Schritt 5 – Konfigurationsdatei ablegen (ausserhalb des Webordners)

Hier stehen die Passwörter. Deshalb liegt die Datei **eine Ebene über `www`** und nie im Webordner oder auf GitHub.

1. **Zwei Zufallswerte erzeugen.** Am einfachsten per SSH auf dem Server, den Befehl zweimal ausführen:
   ```
   php -r 'echo bin2hex(random_bytes(32)), PHP_EOL;'
   ```
   - Der erste Wert ist der **Zugangscode fürs Studio**. Larissa gibt ihn einmal im Tool «Anmeldungen» ein. Gut aufbewahren, z.B. im Passwortmanager.
   - Der zweite ist der **ip_salt**. Er wird nur intern gebraucht.
2. **Datei erstellen.** Per SSH:
   ```
   nano ~/retro-config.php
   ```
   Folgenden Inhalt einfügen und die Werte anpassen. Speichern mit `Ctrl+O` und `Enter`, schliessen mit `Ctrl+X`.
   ```php
   <?php
   return [
     'db' => [
       'dsn'  => 'mysql:host=KONTO.mysql.db.hostpoint.ch;dbname=VOLLER_DB_NAME;charset=utf8mb4',
       'user' => 'DB_BENUTZER',
       'pass' => 'DB_PASSWORT',
     ],
     'studio_token' => 'ERSTER_ZUFALLSWERT',
     'ip_salt'      => 'ZWEITER_ZUFALLSWERT',
     'cors_origins' => ['https://retroaarberg.sanity.studio', 'http://localhost:3333'],
     'mail' => [
       'from'      => 'retro@deine-domain.ch',
       'from_name' => 'Retro Café Bar Aarberg',
       'notify'    => 'deine@adresse.ch',
       'site_url'  => 'https://TEST',
     ],
     'keep_days' => 60,
     'turnstile_secret' => '',
   ];
   ```
   **Ohne Terminal:** Die Vorlage `server/retro-config.sample.php` aus GitHub herunterladen und ausfüllen. Mit FileZilla oder Cyberduck verbinden (Protokoll SFTP, Server `SERVER`, Port 22, Benutzer `KONTO`). Die Datei in den **Startordner** legen, in dem du den Ordner `www` siehst, nicht in `www` hinein.
3. Lage kontrollieren:
   ```
   /home/KONTO/retro-config.php        ← hier
   /home/KONTO/www/retroaarberg/       ← Webseite (füllt GitHub)
   ```

## Schritt 6 – Cronjob für die Löschung nach 60 Tagen

1. Links **«Erweitert» → «Cronjob-Manager»** → neuen Cronjob anlegen.
2. Zeit: Minute `15`, Stunde `3`, Tag `*`, Monat `*`, Wochentag `*`. Das heisst täglich um 03:15. Hostpoint empfiehlt Läufe zwischen 1 und 5 Uhr.
3. Befehl:
   ```
   /usr/local/bin/php -f /home/KONTO/www/retroaarberg/api/_cleanup.php >/dev/null 2>&1
   ```
4. Das E-Mail-Feld leer lassen.

Das Script gibt es auf dem Server erst nach dem ersten Upload in Schritt 7. Bis dahin läuft der Cronjob ins Leere, das schadet nicht.

## Schritt 7 – GitHub mit Hostpoint verbinden

Öffne https://github.com/timomueller-92/retro-aarberg/settings/secrets/actions

**Reiter «Secrets»** → «New repository secret», je einmal:

| Name | Wert |
|---|---|
| `SFTP_HOST` | `SERVER` (z.B. `sl123.web.hostpoint.ch`) |
| `SFTP_USER` | `KONTO` |
| `SFTP_PASSWORD` | Passwort des Hosting-Hauptkontos |

**`SANITY_PROJECT_ID` noch nicht eintragen.** Solange das Secret fehlt, baut die Seite mit den Beispieldaten aus dem Prototyp. So testen wir zuerst nur das Hosting. Sobald im Studio Inhalte erfasst sind, kommt `SANITY_PROJECT_ID` = `piwu4mu0` dazu.

**Reiter «Variables»** → «New repository variable»:

| Name | Wert |
|---|---|
| `SFTP_PATH` | `www/retroaarberg` |
| `PUBLIC_SITE_URL` | `https://TEST` (ohne Schrägstrich am Ende) |
| `NOINDEX` | `true` (Google bleibt draussen, solange getestet wird) |

Dann: Reiter **«Actions»** → links **«Build & Deploy»** → rechts **«Run workflow»** → «Run workflow». Nach ca. 2 Minuten sollte ein grüner Haken erscheinen.

## Schritt 8 – Testen

| Test | Erwartet |
|---|---|
| `https://TEST` öffnen | Startseite mit Beispieldaten, Status «Jetzt offen» bzw. «Geschlossen» |
| `http://TEST` öffnen | leitet auf `https://` um |
| `https://TEST/api/plaetze.php?event=pub-quiz` | `{}` oder Zahlen → PHP läuft, Config gefunden, Datenbank verbunden |
| `https://TEST/api/_lib.php` | **403 Verboten** (richtig so) |
| `https://TEST/robots.txt` | `Disallow: /` |
| Event «Yoga & Brunch» öffnen, Testanmeldung absenden | Erfolgsmeldung, zwei Mails, in phpMyAdmin eine Zeile in `registrations` |

## Wenn etwas nicht geht

| Meldung / Verhalten | Ursache und Lösung |
|---|---|
| Action rot beim Schritt «Upload» | SSH nicht aktiv, falscher Servername oder kein Hauptkonto → Schritt 2 prüfen |
| Seite zeigt Hostpoint-Platzhalter | Zielverzeichnis der Website ≠ `SFTP_PATH` → beides auf `www/retroaarberg` |
| Endlose Weiterleitung oder Zertifikatsfehler | SSL für die Testadresse noch nicht aktiv (Schritt 1.8). Ausstellen dauert ein paar Minuten |
| `plaetze.php` → «Die Anmeldung ist gerade nicht verfügbar» | `retro-config.php` liegt nicht in `/home/KONTO/` |
| `plaetze.php` → Fehler 500 | Datenbankname, Benutzer, Passwort oder Host in der Config falsch, oder der Benutzer hat keine Rechte auf die Datenbank |
| `plaetze.php` zeigt PHP-Code oder Syntaxfehler | PHP-Version zu alt → auf 8.1 oder neuer stellen |
| Anmeldung klappt, aber keine Mail | Absender existiert nicht als Postfach, Spam-Ordner prüfen |

---

**Danach:** Schick mir die Testadresse. Ich trage sie im Studio als Adresse der Anmelde-API ein. Dann deployen wir das Studio, und du richtest den Sanity-Webhook ein (README, Schritt 5).
