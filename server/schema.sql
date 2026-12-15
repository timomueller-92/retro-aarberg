-- Retro Café Bar – Event-Anmeldungen (MariaDB auf Hostpoint)
-- Einmal im Hostpoint Control Panel bzw. phpMyAdmin ausführen.
CREATE TABLE IF NOT EXISTS registrations (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_slug  VARCHAR(120) NOT NULL,
  event_title VARCHAR(160) NOT NULL,
  event_date  DATE         NOT NULL,
  event_time  CHAR(5)      NOT NULL,
  name        VARCHAR(80)  NOT NULL,
  email       VARCHAR(120) NOT NULL DEFAULT '',
  phone       VARCHAR(40)  NOT NULL DEFAULT '',
  persons     TINYINT UNSIGNED NOT NULL DEFAULT 1,
  note        VARCHAR(200) NOT NULL DEFAULT '',
  source      ENUM('Webseite','Von Hand') NOT NULL DEFAULT 'Webseite',
  ip_hash     CHAR(64)     NOT NULL DEFAULT '',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_event (event_slug, event_date),
  KEY idx_date (event_date),
  KEY idx_ip (ip_hash, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
