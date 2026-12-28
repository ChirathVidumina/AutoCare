-- =====================================================================
-- V060  Support tickets and live assistance (M1 customer side).
-- EER: SUPPORT_TICKET ("raises", "handles"), TICKET_MESSAGE (weak, "has"),
-- LIVE_ASSIST_SESSION ("requests", "accepts", "about" VEHICLE,
-- "responds to" = staff assigns a mechanic, with assigned_at).
-- Created before job cards because a job card can result from a session.
-- =====================================================================

CREATE TABLE support_ticket (
    ticket_id           VARCHAR(10)  PRIMARY KEY,  -- 'TKT-0001'
    customer_id         VARCHAR(10)  NOT NULL REFERENCES registered_customer (customer_id),  -- "raises"
    handled_by_staff_id VARCHAR(10)  REFERENCES staff (user_id),  -- "handles"
    subject             VARCHAR(150) NOT NULL,
    description         TEXT         NOT NULL,
    category            VARCHAR(40),
    priority            VARCHAR(10)  NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW', 'NORMAL', 'HIGH')),
    status              VARCHAR(12)  NOT NULL DEFAULT 'OPEN'
                                     CHECK (status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')),
    created_by          VARCHAR(100),
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by          VARCHAR(100),
    updated_at          TIMESTAMPTZ,
    is_deleted          BOOLEAN      NOT NULL DEFAULT FALSE
);

CREATE INDEX ix_ticket_customer ON support_ticket (customer_id);

-- Weak entity: message_no is the partial key inside one ticket
CREATE TABLE ticket_message (
    ticket_id   VARCHAR(10)  NOT NULL REFERENCES support_ticket (ticket_id),
    message_no  SMALLINT     NOT NULL CHECK (message_no > 0),
    message     TEXT         NOT NULL,
    sender_type VARCHAR(10)  NOT NULL CHECK (sender_type IN ('CUSTOMER', 'STAFF')),
    sent_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    created_by  VARCHAR(100),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by  VARCHAR(100),
    updated_at  TIMESTAMPTZ,
    is_deleted  BOOLEAN      NOT NULL DEFAULT FALSE,
    PRIMARY KEY (ticket_id, message_no)
);

CREATE TABLE live_assist_session (
    session_id           VARCHAR(10)  PRIMARY KEY,  -- 'LAS-0001'
    customer_id          VARCHAR(10)  NOT NULL REFERENCES registered_customer (customer_id),  -- "requests"
    vehicle_id           VARCHAR(10)  REFERENCES vehicle (vehicle_id),  -- "about"
    accepted_by_staff_id VARCHAR(10)  REFERENCES staff (user_id),  -- "accepts"
    mechanic_id          VARCHAR(10)  REFERENCES mechanic (mechanic_id),  -- "responds to"
    mechanic_assigned_by VARCHAR(10)  REFERENCES staff (user_id),
    mechanic_assigned_at TIMESTAMPTZ,
    status               VARCHAR(12)  NOT NULL DEFAULT 'REQUESTED'
                                      CHECK (status IN ('REQUESTED', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED')),
    started_at           TIMESTAMPTZ,
    ended_at             TIMESTAMPTZ,
    latitude             NUMERIC(9,6) CHECK (latitude BETWEEN -90 AND 90),
    longitude            NUMERIC(9,6) CHECK (longitude BETWEEN -180 AND 180),
    diagnostic_notes     TEXT,
    created_by           VARCHAR(100),
    created_at           TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by           VARCHAR(100),
    updated_at           TIMESTAMPTZ,
    is_deleted           BOOLEAN      NOT NULL DEFAULT FALSE,
    -- An assignment is made by exactly one staff member at one time (constraint 2)
    CONSTRAINT chk_las_assignment CHECK (
        (mechanic_id IS NULL AND mechanic_assigned_by IS NULL AND mechanic_assigned_at IS NULL)
        OR (mechanic_id IS NOT NULL AND mechanic_assigned_by IS NOT NULL AND mechanic_assigned_at IS NOT NULL)),
    CONSTRAINT chk_las_times CHECK (ended_at IS NULL OR started_at IS NULL OR ended_at >= started_at)
);
