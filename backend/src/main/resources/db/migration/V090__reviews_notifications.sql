-- =====================================================================
-- V090  Reviews (M3) and notifications (shared)
-- EER: REVIEW ("receives": at most one per completed JOB_CARD, rating 1-5),
-- NOTIFICATION ("receives" by USER; walk-in customers use recipient_email).
-- "Only the job card's registered customer can review" and "only completed
-- job cards" are checked in the service layer.
-- =====================================================================

CREATE TABLE review (
    review_id       VARCHAR(10)  PRIMARY KEY,  -- 'REV-0001'
    job_card_id     VARCHAR(10)  NOT NULL UNIQUE REFERENCES job_card (job_card_id),
    rating          SMALLINT     NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment         TEXT,
    first_name_only BOOLEAN      NOT NULL DEFAULT TRUE,  -- show "Amila R." publicly
    is_hidden       BOOLEAN      NOT NULL DEFAULT FALSE,  -- staff moderation
    created_by      VARCHAR(100),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by      VARCHAR(100),
    updated_at      TIMESTAMPTZ,
    is_deleted      BOOLEAN      NOT NULL DEFAULT FALSE
);

CREATE TABLE notification (
    notification_id VARCHAR(10)  PRIMARY KEY,  -- 'NTF-0001'
    user_id         VARCHAR(10)  REFERENCES app_user (user_id),
    recipient_email VARCHAR(150),
    type            VARCHAR(10)  NOT NULL CHECK (type IN ('EMAIL', 'SMS', 'IN_APP')),
    subject         VARCHAR(150) NOT NULL,
    message         TEXT         NOT NULL,
    sent_at         TIMESTAMPTZ,
    delivery_status VARCHAR(10)  NOT NULL DEFAULT 'PENDING' CHECK (delivery_status IN ('PENDING', 'SENT', 'FAILED')),
    created_by      VARCHAR(100),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by      VARCHAR(100),
    updated_at      TIMESTAMPTZ,
    is_deleted      BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_notification_target CHECK (user_id IS NOT NULL OR recipient_email IS NOT NULL)
);

CREATE INDEX ix_notification_user ON notification (user_id);
