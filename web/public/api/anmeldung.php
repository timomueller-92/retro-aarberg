<?php
// POST /api/anmeldung.php – Anmeldung über das Formular auf der Event-Seite.
declare(strict_types=1);
require __DIR__ . '/_lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') json_out(['ok' => false, 'error' => 'Nur POST.'], 405);
$cfg = retro_config();
$in = json_in();

// Honeypot: Bots füllen das versteckte Feld aus. Freundlich antworten, nichts speichern.
if (!empty($in['website'])) json_out(['ok' => true]);

$slug = clean($in['event'] ?? '', 120);
$date = clean($in['date'] ?? '', 10);
$name = clean($in['name'] ?? '', 80);
$email = clean($in['email'] ?? '', 120);
$phone = clean($in['phone'] ?? '', 40);
$note = clean($in['note'] ?? '', 200);
$persons = (int)($in['persons'] ?? 1);

$events = events_index();
$ev = $events[$slug] ?? null;
if (!$ev) json_out(['ok' => false, 'error' => 'Für dieses Event ist keine Anmeldung möglich.'], 404);
if (!isset($ev['dates'][$date])) json_out(['ok' => false, 'error' => 'Dieser Termin ist nicht mehr verfügbar.'], 422);
if ($name === '') json_out(['ok' => false, 'error' => 'Bitte gib deinen Namen ein.'], 422);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_out(['ok' => false, 'error' => 'Bitte gib eine gültige E-Mail-Adresse ein.'], 422);
if ($persons < 1 || $persons > 20) json_out(['ok' => false, 'error' => 'Bitte zwischen 1 und 20 Personen angeben.'], 422);
if (strtotime($date . ' 23:59') < time()) json_out(['ok' => false, 'error' => 'Dieser Termin ist vorbei.'], 422);

// Optional: Cloudflare Turnstile
if (!empty($cfg['turnstile_secret'])) {
  $ctx = stream_context_create(['http' => ['method' => 'POST', 'header' => 'Content-Type: application/x-www-form-urlencoded', 'timeout' => 5,
    'content' => http_build_query(['secret' => $cfg['turnstile_secret'], 'response' => (string)($in['turnstile'] ?? ''), 'remoteip' => $_SERVER['REMOTE_ADDR'] ?? ''])]]);
  $r = json_decode((string)@file_get_contents('https://challenges.cloudflare.com/turnstile/v0/siteverify', false, $ctx), true);
  if (empty($r['success'])) json_out(['ok' => false, 'error' => 'Spam-Schutz fehlgeschlagen. Bitte Seite neu laden.'], 422);
}

// Spam-Bremse: max. 5 Anmeldungen pro Gerät in 10 Minuten (IP nur gehasht gespeichert)
$ipHash = hash('sha256', ($cfg['ip_salt'] ?? '') . ($_SERVER['REMOTE_ADDR'] ?? ''));
$st = db()->prepare('SELECT COUNT(*) FROM registrations WHERE ip_hash = ? AND created_at > (NOW() - INTERVAL 10 MINUTE)');
$st->execute([$ipHash]);
if ((int)$st->fetchColumn() >= 5) json_out(['ok' => false, 'error' => 'Zu viele Anmeldungen in kurzer Zeit. Bitte später nochmals versuchen.'], 429);

// Plätze prüfen und speichern (gesperrt, damit zwei gleichzeitige Anmeldungen nicht überbuchen)
$pdo = db();
$pdo->beginTransaction();
try {
  if (!empty($ev['capacity'])) {
    $lock = $pdo->prepare('SELECT COALESCE(SUM(persons),0) FROM registrations WHERE event_slug = ? AND event_date = ? FOR UPDATE');
    $lock->execute([$slug, $date]);
    $left = (int)$ev['capacity'] - (int)$lock->fetchColumn();
    if ($persons > $left) { $pdo->rollBack(); json_out(['ok' => false, 'error' => $left <= 0 ? 'Dieser Termin ist leider ausgebucht.' : "Für diesen Termin sind nur noch $left Plätze frei."], 409); }
  }
  $ins = $pdo->prepare('INSERT INTO registrations (event_slug, event_title, event_date, event_time, name, email, phone, persons, note, source, ip_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
  $ins->execute([$slug, $ev['title'], $date, $ev['dates'][$date], $name, $email, $phone, $persons, $note, 'Webseite', $ipHash]);
  $pdo->commit();
} catch (Throwable $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  error_log('retro anmeldung: ' . $e->getMessage());
  json_out(['ok' => false, 'error' => 'Die Anmeldung hat nicht geklappt. Bitte versuch es nochmals oder ruf uns an.'], 500);
}

// Mails: Bestätigung an den Gast, Info an die Betreiberin
$m = $cfg['mail'] ?? [];
$when = fmt_date($date) . ', ' . $ev['dates'][$date] . ' Uhr';
$link = rtrim($m['site_url'] ?? '', '/') . '/events/' . $slug;
send_mail($email, "Anmeldung: {$ev['title']}, " . fmt_date($date),
  "Hallo $name\n\nDanke für deine Anmeldung! Wir haben dich eingetragen:\n\n{$ev['title']}\n$when\n$persons " . ($persons === 1 ? 'Person' : 'Personen') . ($note ? "\n$note" : '') .
  "\n\nRetro Café Bar, Bahnhofstrasse 19, 3270 Aarberg\n$link\n\nFalls du nicht kommen kannst, antworte einfach auf diese E-Mail.\n\nDeine Angaben verwenden wir nur für dieses Event und löschen sie " . (int)($cfg['keep_days'] ?? 60) . " Tage danach automatisch.",
  $m['notify'] ?? null);
send_mail($m['notify'] ?? '', "Neue Anmeldung: {$ev['title']} " . fmt_date($date) . " ($persons P.)",
  "Neue Anmeldung über die Webseite:\n\n{$ev['title']} · $when\nName: $name\nPersonen: $persons\nE-Mail: $email\nTelefon: $phone\nBemerkung: $note\n\nAlle Anmeldungen: im Studio unter «Anmeldungen».",
  $email);

json_out(['ok' => true]);
