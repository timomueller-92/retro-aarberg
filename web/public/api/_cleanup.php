<?php
// Cronjob (Hostpoint Control Panel → Cronjobs), täglich z.B. 03:30:
//   php /home/<konto>/www/retroaarberg.ch/api/_cleanup.php
// Löscht Anmeldungen 60 Tage nach dem Event. Über den Browser nicht erreichbar (.htaccess sperrt _-Dateien).
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }
require __DIR__ . '/_lib.php';
$n = cleanup();
echo date('c') . " – $n Anmeldung(en) gelöscht\n";
