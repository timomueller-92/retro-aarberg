<?php
// GET /api/plaetze.php?event=pub-quiz – belegte Plätze pro Termin (nur Zahlen, keine Namen).
declare(strict_types=1);
require __DIR__ . '/_lib.php';

$slug = clean($_GET['event'] ?? '', 120);
$ev = events_index()[$slug] ?? null;
if (!$ev || empty($ev['capacity'])) json_out([]);
$st = db()->prepare('SELECT event_date, SUM(persons) AS n FROM registrations WHERE event_slug = ? AND event_date >= CURDATE() GROUP BY event_date');
$st->execute([$slug]);
$out = [];
foreach ($st as $r) $out[$r['event_date']] = (int)$r['n'];
header('Cache-Control: public, max-age=30');
echo json_encode((object)$out);
