<?php
// Retro Café Bar – Konfiguration für die Anmelde-API.
// Diese Datei NICHT in den Webordner legen, sondern eine Ebene darüber,
// z.B. /home/<konto>/retro-config.php (der Webordner ist z.B. /home/<konto>/www/retroaarberg.ch).
// Nie ins Git-Repo committen.
return [
  'db' => [
    'dsn'  => 'mysql:host=localhost;dbname=DATENBANKNAME;charset=utf8mb4',
    'user' => 'DB_BENUTZER',
    'pass' => 'DB_PASSWORT',
  ],
  // Langer Zufallswert, z.B. mit: php -r "echo bin2hex(random_bytes(32));"
  // Larissa gibt ihn einmal im Studio-Tool «Anmeldungen» ein.
  'studio_token' => 'HIER_LANGEN_ZUFALLSWERT_EINTRAGEN',
  // Zufallswert, um IP-Adressen nur gehasht zu speichern (Spam-Schutz)
  'ip_salt' => 'HIER_ANDEREN_ZUFALLSWERT_EINTRAGEN',
  // Studio-Adresse(n), die die Listen abrufen dürfen
  'cors_origins' => ['https://retroaarberg.sanity.studio', 'http://localhost:3333'],
  'mail' => [
    'from'      => 'info@retroaarberg.ch',     // Postfach auf Hostpoint
    'from_name' => 'Retro Café Bar Aarberg',
    'notify'    => 'info@retroaarberg.ch',     // bekommt jede neue Anmeldung
    'site_url'  => 'https://retroaarberg.ch',
  ],
  'keep_days' => 60,                           // Löschung X Tage nach dem Event
  // Optional: Cloudflare Turnstile gegen Spam (leer lassen = aus)
  'turnstile_secret' => '',
];
