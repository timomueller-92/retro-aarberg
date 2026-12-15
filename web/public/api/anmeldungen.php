<?php
// /api/anmeldungen.php – Listen für das Studio-Tool «Anmeldungen». Nur mit Zugangscode (Header X-Retro-Token).
//   GET                 → alle Anmeldungen (noch nicht gelöschte), gruppiert vom Studio
//   POST  {…}           → Anmeldung von Hand erfassen
//   DELETE ?id=123      → Anmeldung entfernen
declare(strict_types=1);
require __DIR__ . '/_lib.php';

cors_studio();
require_token();
cleanup(); // Datenschutz: bei jedem Abruf auch aufräumen

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$keep = (int)(retro_config()['keep_days'] ?? 60);

if ($method === 'GET') {
  $rows = db()->query('SELECT id, event_slug, event_title, event_date, event_time, name, email, phone, persons, note, source, created_at FROM registrations ORDER BY event_date, event_time, created_at')->fetchAll();
  json_out(['ok' => true, 'keepDays' => $keep, 'events' => events_index(), 'registrations' => $rows]);
}

if ($method === 'POST') {
  $in = json_in();
  $slug = clean($in['event'] ?? '', 120); $date = clean($in['date'] ?? '', 10);
  $ev = events_index()[$slug] ?? null;
  if (!$ev || !isset($ev['dates'][$date])) json_out(['ok' => false, 'error' => 'Unbekannter Termin.'], 422);
  $name = clean($in['name'] ?? '', 80);
  if ($name === '') json_out(['ok' => false, 'error' => 'Bitte einen Namen eingeben.'], 422);
  $persons = max(1, min(20, (int)($in['persons'] ?? 1)));
  if (!empty($ev['capacity']) && booked($slug, $date) + $persons > (int)$ev['capacity']) json_out(['ok' => false, 'error' => 'Nicht mehr genug freie Plätze.'], 409);
  $contact = clean($in['contact'] ?? '', 120);
  $isMail = (bool)filter_var($contact, FILTER_VALIDATE_EMAIL);
  $st = db()->prepare('INSERT INTO registrations (event_slug, event_title, event_date, event_time, name, email, phone, persons, note, source) VALUES (?,?,?,?,?,?,?,?,?,?)');
  $st->execute([$slug, $ev['title'], $date, $ev['dates'][$date], $name, $isMail ? $contact : '', $isMail ? '' : mb_substr($contact, 0, 40), $persons, clean($in['note'] ?? '', 200), 'Von Hand']);
  json_out(['ok' => true, 'id' => (int)db()->lastInsertId()]);
}

if ($method === 'DELETE') {
  $id = (int)($_GET['id'] ?? 0);
  $st = db()->prepare('DELETE FROM registrations WHERE id = ?');
  $st->execute([$id]);
  json_out(['ok' => true, 'deleted' => $st->rowCount()]);
}

json_out(['ok' => false, 'error' => 'Methode nicht erlaubt.'], 405);
