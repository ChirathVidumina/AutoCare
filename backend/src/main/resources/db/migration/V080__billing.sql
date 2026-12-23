-- =====================================================================
-- V080  Invoices and payments (M4)
-- EER: INVOICE ("generates" from JOB_CARD 1:1, or "billed by" for one
-- CUSTOMER_PACKAGE purchase - never both), PAYMENT ("settled by").
-- subtotal and grand_total are derived from the job card lines or the package price:
--   subtotal  = labour + parts  (or the package price)
--   tax_amount  = (subtotal + service_charge) * tax_rate / 100  (stored)
--   grand_total = subtotal + service_charge + tax_amount - discount
-- service_charge is stored so an old invoice keeps the charge used on the day.
-- =====================================================================

CREATE TABLE invoice (
    invoice_id          VARCHAR(10)   PRIMARY KEY,  -- 'INV-0001' (EER invoice_no)
    job_card_id         VARCHAR(10)   UNIQUE REFERENCES job_card (job_card_id),
    customer_package_id VARCHAR(10)   UNIQUE REFERENCES customer_package (customer_package_id),
    issue_date          DATE          NOT NULL DEFAULT CURRENT_DATE,
    due_date            DATE          NOT NULL,
    service_charge      NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (service_charge >= 0),
    discount            NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
    tax_amount          NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
    status              VARCHAR(10)   NOT NULL DEFAULT 'DRAFT'
                                      CHECK (status IN ('DRAFT', 'PENDING', 'PAID', 'OVERDUE', 'CANCELLED')),
    created_by          VARCHAR(100),
    created_at          TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_by          VARCHAR(100),
    updated_at          TIMESTAMPTZ,
    is_deleted          BOOLEAN       NOT NULL DEFAULT FALSE,
    -- Exactly one source: a job card or a package purchase
    CONSTRAINT chk_invoice_source CHECK ((job_card_id IS NULL) <> (customer_package_id IS NULL)),
    CONSTRAINT chk_invoice_dates CHECK (due_date >= issue_date)
);

CREATE TABLE payment (
    payment_id VARCHAR(10)   PRIMARY KEY,  -- 'PAY-0001'
    invoice_id VARCHAR(10)   NOT NULL REFERENCES invoice (invoice_id),  -- "settled by" (total)
    amount     NUMERIC(12,2) NOT NULL CHECK (amount > 0),
    method     VARCHAR(10)   NOT NULL CHECK (method IN ('CASH', 'CARD', 'BANK')),
    paid_at    TIMESTAMPTZ   NOT NULL DEFAULT now(),
    status     VARCHAR(10)   NOT NULL DEFAULT 'COMPLETED' CHECK (status IN ('COMPLETED', 'REFUNDED', 'FAILED')),
    created_by VARCHAR(100),
    created_at TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_by VARCHAR(100),
    updated_at TIMESTAMPTZ,
    is_deleted BOOLEAN       NOT NULL DEFAULT FALSE
);

CREATE INDEX ix_payment_invoice ON payment (invoice_id);
