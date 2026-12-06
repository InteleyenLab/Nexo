// Database schema for the internal app (staff accounts, sessions, case work).

export async function ensureInternalSchema(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS staff_users (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(190) NOT NULL UNIQUE,
      name VARCHAR(160) NOT NULL,
      role VARCHAR(24) NOT NULL,
      password_hash VARCHAR(255) NULL,
      totp_secret VARCHAR(64) NULL,
      totp_enabled TINYINT(1) NOT NULL DEFAULT 0,
      active TINYINT(1) NOT NULL DEFAULT 1,
      invite_token_hash CHAR(64) NULL,
      invite_expires_at DATETIME NULL,
      failed_logins INT NOT NULL DEFAULT 0,
      locked_until DATETIME NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS staff_sessions (
      token_hash CHAR(64) NOT NULL PRIMARY KEY,
      user_id BIGINT UNSIGNED NOT NULL,
      mfa_ok TINYINT(1) NOT NULL DEFAULT 0,
      expires_at DATETIME NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_staff_sessions_user (user_id),
      CONSTRAINT fk_staff_sessions_user FOREIGN KEY (user_id) REFERENCES staff_users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  const [columns] = await pool.query(
    "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'intake_submissions'"
  );
  const existing = new Set(columns.map((row) => row.COLUMN_NAME));
  if (!existing.has('assigned_to')) await pool.query('ALTER TABLE intake_submissions ADD COLUMN assigned_to BIGINT UNSIGNED NULL');
  if (!existing.has('updated_at')) {
    await pool.query('ALTER TABLE intake_submissions ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP');
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS case_notes (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      submission_id BIGINT UNSIGNED NOT NULL,
      user_id BIGINT UNSIGNED NOT NULL,
      body TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_case_notes_submission (submission_id),
      CONSTRAINT fk_case_notes_submission FOREIGN KEY (submission_id) REFERENCES intake_submissions(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS case_checklist (
      submission_id BIGINT UNSIGNED NOT NULL,
      item_key VARCHAR(40) NOT NULL,
      done TINYINT(1) NOT NULL DEFAULT 0,
      updated_by BIGINT UNSIGNED NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (submission_id, item_key),
      CONSTRAINT fk_case_checklist_submission FOREIGN KEY (submission_id) REFERENCES intake_submissions(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  // Audit trail: who did what. No personal data in `detail`.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS case_events (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      submission_id BIGINT UNSIGNED NULL,
      user_id BIGINT UNSIGNED NULL,
      action VARCHAR(40) NOT NULL,
      detail VARCHAR(255) NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_case_events_submission (submission_id, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}
