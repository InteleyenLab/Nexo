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

  // ---- Phase 2: payments, appointments, settings ----
  await pool.query(`
    CREATE TABLE IF NOT EXISTS case_payments (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      submission_id BIGINT UNSIGNED NOT NULL,
      kind VARCHAR(16) NOT NULL DEFAULT 'estudio',
      amount_cop INT UNSIGNED NOT NULL,
      method VARCHAR(16) NOT NULL DEFAULT 'transferencia',
      transfer_reference VARCHAR(80) NULL,
      paid_on DATE NULL,
      note VARCHAR(255) NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'pendiente',
      registered_by BIGINT UNSIGNED NULL,
      confirmed_by BIGINT UNSIGNED NULL,
      confirmed_at DATETIME NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_case_payments_submission (submission_id),
      INDEX idx_case_payments_status (status),
      CONSTRAINT fk_case_payments_submission FOREIGN KEY (submission_id) REFERENCES intake_submissions(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  const [payCols] = await pool.query(
    "SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'case_payments'"
  );
  if (!payCols.some((row) => row.COLUMN_NAME === 'checkout_url')) {
    await pool.query('ALTER TABLE case_payments ADD COLUMN checkout_url VARCHAR(500) NULL');
  }
  // starts_at is stored in UTC.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS case_appointments (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      submission_id BIGINT UNSIGNED NOT NULL,
      advisor_id BIGINT UNSIGNED NOT NULL,
      starts_at DATETIME NOT NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'programada',
      decision VARCHAR(16) NULL,
      summary TEXT NULL,
      reminder_24_sent TINYINT(1) NOT NULL DEFAULT 0,
      reminder_2_sent TINYINT(1) NOT NULL DEFAULT 0,
      created_by BIGINT UNSIGNED NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_case_appointments_start (starts_at),
      INDEX idx_case_appointments_advisor (advisor_id, starts_at),
      CONSTRAINT fk_case_appointments_submission FOREIGN KEY (submission_id) REFERENCES intake_submissions(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS app_settings (
      skey VARCHAR(40) NOT NULL PRIMARY KEY,
      svalue VARCHAR(500) NOT NULL DEFAULT ''
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS allies (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      kind VARCHAR(16) NOT NULL,
      city VARCHAR(60) NOT NULL,
      contact_name VARCHAR(120) NULL,
      phone VARCHAR(30) NULL,
      email VARCHAR(120) NULL,
      notes VARCHAR(500) NULL,
      active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_allies_city_kind (city, kind)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS case_referrals (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      submission_id BIGINT UNSIGNED NOT NULL,
      ally_id BIGINT UNSIGNED NOT NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'derivado',
      note VARCHAR(255) NULL,
      created_by BIGINT UNSIGNED NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_case_referrals_submission (submission_id),
      INDEX idx_case_referrals_ally (ally_id),
      CONSTRAINT fk_case_referrals_submission FOREIGN KEY (submission_id) REFERENCES intake_submissions(id) ON DELETE CASCADE,
      CONSTRAINT fk_case_referrals_ally FOREIGN KEY (ally_id) REFERENCES allies(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS case_fees (
      submission_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
      model VARCHAR(16) NOT NULL,
      status VARCHAR(16) NOT NULL DEFAULT 'propuesta',
      fixed_cop INT UNSIGNED NOT NULL DEFAULT 0,
      percent DECIMAL(5,2) NOT NULL DEFAULT 0,
      claim_amount_cop BIGINT UNSIGNED NOT NULL DEFAULT 0,
      recovered_cop BIGINT UNSIGNED NOT NULL DEFAULT 0,
      note VARCHAR(255) NULL,
      updated_by BIGINT UNSIGNED NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_case_fees_submission FOREIGN KEY (submission_id) REFERENCES intake_submissions(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS services (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      description VARCHAR(500) NULL,
      pricing_model VARCHAR(16) NOT NULL DEFAULT 'por_definir',
      base_cop INT UNSIGNED NOT NULL DEFAULT 0,
      percent DECIMAL(5,2) NOT NULL DEFAULT 0,
      active TINYINT(1) NOT NULL DEFAULT 1,
      sort_order INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  // One initial row, only when the catalog is empty. No other prices are invented.
  await pool.query(`
    INSERT INTO services (name, description, pricing_model, base_cop, percent, active, sort_order)
    SELECT 'Estudio inicial (45 min)', 'Sesión de orientación inicial con un asesor.', 'fijo', 70000, 0, 1, 0
    FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM services)
  `);
}
