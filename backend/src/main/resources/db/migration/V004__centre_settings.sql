-- =====================================================================
-- V004  Centre settings (EER: CENTRE_SETTINGS) - exactly one row.
-- One tax rate and service charge used by both job cards and invoices.
-- tax_rate is a PERCENT: 18.00 means 18 %.
-- =====================================================================

CREATE TABLE centre_settings (
    setting_id     SMALLINT      PRIMARY KEY DEFAULT 1 CHECK (setting_id = 1),
    opening_time   TIME          NOT NULL,
    closing_time   TIME          NOT NULL,
    slot_minutes   SMALLINT      NOT NULL CHECK (slot_minutes BETWEEN 15 AND 240),
    bay_count      SMALLINT      NOT NULL CHECK (bay_count BETWEEN 1 AND 50),
    tax_rate       NUMERIC(5,2)  NOT NULL CHECK (tax_rate BETWEEN 0 AND 100),
    service_charge NUMERIC(12,2) NOT NULL CHECK (service_charge >= 0),
    created_by     VARCHAR(100),
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_by     VARCHAR(100),
    updated_at     TIMESTAMPTZ,
    is_deleted     BOOLEAN       NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_settings_hours CHECK (closing_time > opening_time)
);

INSERT INTO centre_settings (
    setting_id, opening_time, closing_time, slot_minutes, bay_count, tax_rate, service_charge, created_by
) VALUES
    (1, '08:00', '17:30', 60, 4, 18.00, 500.00, 'system');
