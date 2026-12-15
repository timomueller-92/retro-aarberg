<?php
// Gemeinsame Funktionen der Anmelde-API. Wird von den anderen Scripts eingebunden, nie direkt aufgerufen.
declare(strict_types=1);

function retro_config(): array {
  static $cfg = null;
  if ($cfg !== null) return $cfg;
  $candidates = array_filter([
    getenv('RETRO_CONFIG') ?: null,
    dirname(__DIR__, 2) . '/retro-config.php',   // eine Ebene über dem Webordner
    dirname(__DIR__, 3) . '/retro-config.php',
    dirname(__DIR__, 4) . '/retro-config.php',
  ]);
  foreach ($candidates as $p) if (is_file($p)) { $cfg = require $p; return $cfg; }
  json_out(['ok' => false, 'error' => 'Die Anmeldung ist gerade nicht verfügbar.'], 503);
}

function db(): PDO {
  static $pdo = null;
  if ($pdo) return $pdo;
  $c = retro_config()['db'];
  $pdo = new PDO($c['dsn'], $c['user'], $c['pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
  return $pdo;
}

function json_out(array $data, int $status = 200): never {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  echo json_encode($data, JSON_UNESCAPED_UNICODE);
  exit;
}

function json_in(): array {
  $raw = file_get_contents('php://input') ?: '';
  if (strlen($raw) > 10000) json_out(['ok' => false, 'error' => 'Anfrage zu gross.'], 413);
  $d = json_decode($raw, true);
  return is_array($d) ? $d : [];
}

function clean(mixed $v, int $max): string {
  $s = trim(preg_replace('/[\x00-\x1F\x7F<>]/u', '', (string)$v) ?? '');
  return mb_substr($s, 0, $max);
}

/** Event-Daten aus dem letzten Build (Termine, Plätze). */
function events_index(): array {
  $f = dirname(__DIR__) . '/api/events.json';
  $j = is_file($f) ? json_decode((string)file_get_contents($f), true) : null;
  return $j['events'] ?? [];
}

function booked(string $slug, string $date): int {
  $st = db()->prepare('SELECT COALESCE(SUM(persons),0) FROM registrations WHERE event_slug = ? AND event_date = ?');
  $st->execute([$slug, $date]);
  return (int)$st->fetchColumn();
}

/** Datenschutz: alles löschen, was älter als keep_days nach dem Event ist. */
function cleanup(): int {
  $days = (int)(retro_config()['keep_days'] ?? 60);
  $st = db()->prepare('DELETE FROM registrations WHERE event_date < (CURDATE() - INTERVAL ? DAY)');
  $st->execute([$days]);
  return $st->rowCount();
}

function cors_studio(): void {
  $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
  if ($origin && in_array($origin, retro_config()['cors_origins'] ?? [], true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
    header('Access-Control-Allow-Headers: Content-Type, X-Retro-Token');
    header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
  }
  if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }
}

function require_token(): void {
  $t = $_SERVER['HTTP_X_RETRO_TOKEN'] ?? '';
  $want = (string)(retro_config()['studio_token'] ?? '');
  if (strlen($want) < 32 || !hash_equals($want, $t)) { usleep(300000); json_out(['ok' => false, 'error' => 'Zugangscode stimmt nicht.'], 401); }
}

function send_mail(string $to, string $subject, string $body, ?string $replyTo = null): void {
  $m = retro_config()['mail'] ?? [];
  if (!$to || empty($m['from'])) return;
  $from = sprintf('=?UTF-8?B?%s?= <%s>', base64_encode($m['from_name'] ?? 'Retro Café Bar'), $m['from']);
  $headers = ["From: $from", 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: 8bit'];
  if ($replyTo) $headers[] = "Reply-To: $replyTo";
  @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, implode("\r\n", $headers), '-f' . $m['from']);
}

function fmt_date(string $iso): string {
  $wd = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  $t = strtotime($iso . ' 12:00');
  return $wd[(int)date('w', $t)] . ' ' . date('d.m.Y', $t);
}
