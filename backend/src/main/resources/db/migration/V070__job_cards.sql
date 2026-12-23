-- =====================================================================
-- V070  Job cards (M2)
-- EER: JOB_CARD ("serviced in" VEHICLE, "creates" by STAFF,

-- "converts to" from BOOKING 1:1, "results in" from LIVE_ASSIST_SESSION 1:1,
-- "assigned to" = staff assigns the lead mechanic, with assigned_at),
-- JOB_TASK (weak; "refers to" SERVICE; "performed by" MECHANIC),
-- "uses" INVENTORY_ITEM with quantity and unit_price,
-- inspection_photos (multivalued attribute).
-- job_card_id is the job number shown in the UI ('JC-0146').
-- labour_total and parts_total are derived (sums of the lines below).
-- =====================================================================

CREATE TABLE job_card (
    job_card_id         VARCHAR(10)  PRIMARY KEY,  -- 'JC-0146' (EER job_no)
    vehicle_id          VARCHAR(10)  NOT NULL REFERENCES vehicle (vehicle_id),
    created_by_staff_id VARCHAR(10)  NOT NULL REFERENCES staff (user_id),  -- "creates" (total)
    booking_id          VARCHAR(10)  UNIQUE REFERENCES booking (booking_id),  -- "converts to"
    live_session_id     VARCHAR(10)  UNIQUE REFERENCES live_assist_session (session_id),  -- "results in"
    status              VARCHAR(12)  NOT NULL DEFAULT 'OPEN'
                                     CHECK (status IN ('OPEN', 'IN_PROGRESS', 'COMPLETED', 'INVOICED', 'CANCELLED')),
    priority            VARCHAR(10)  NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('LOW', 'NORMAL', 'HIGH')),
    issue_description   TEXT         NOT NULL,
    mileage             INTEGER      NOT NULL CHECK (mileage >= 0),  -- km at this visit
    fuel_level          SMALLINT     NOT NULL CHECK (fuel_level BETWEEN 0 AND 100),  -- percent
    job_note            TEXT,  -- notes for mechanics
    lead_mechanic_id    VARCHAR(10)  REFERENCES mechanic (mechanic_id),  -- "assigned to"
    lead_assigned_by    VARCHAR(10)  REFERENCES staff (user_id),
    lead_assigned_at    TIMESTAMPTZ,
    completed_at        TIMESTAMPTZ,
    created_by          VARCHAR(100),
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by          VARCHAR(100),
    updated_at          TIMESTAMPTZ,
    is_deleted          BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_job_lead_assignment CHECK (
        (lead_mechanic_id IS NULL AND lead_assigned_by IS NULL AND lead_assigned_at IS NULL)
        OR (lead_mechanic_id IS NOT NULL AND lead_assigned_by IS NOT NULL AND lead_assigned_at IS NOT NULL)),
    CONSTRAINT chk_job_completed CHECK (
        (status IN ('COMPLETED', 'INVOICED')) = (completed_at IS NOT NULL))
);

CREATE INDEX ix_job_card_vehicle ON job_card (vehicle_id);
CREATE INDEX ix_job_card_status ON job_card (status) WHERE NOT is_deleted;

-- Weak entity: task_no is the partial key inside one job card
CREATE TABLE job_task (
    job_card_id          VARCHAR(10)   NOT NULL REFERENCES job_card (job_card_id),
    task_no              SMALLINT      NOT NULL CHECK (task_no > 0),
    service_id           VARCHAR(10)   REFERENCES service (service_id),  -- NULL = custom task
    description          VARCHAR(150)  NOT NULL,
    status               VARCHAR(12)   NOT NULL DEFAULT 'PENDING'
                                       CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED')),
    est_hours            NUMERIC(5,2)  NOT NULL CHECK (est_hours > 0),
    actual_hours         NUMERIC(5,2)  CHECK (actual_hours >= 0),
    labour_cost          NUMERIC(12,2) NOT NULL CHECK (labour_cost >= 0),  -- frozen price
    mechanic_id          VARCHAR(10)   REFERENCES mechanic (mechanic_id),  -- "performed by"
    mechanic_assigned_by VARCHAR(10)   REFERENCES staff (user_id),
    mechanic_assigned_at TIMESTAMPTZ,
    created_by           VARCHAR(100),
    created_at           TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_by           VARCHAR(100),
    updated_at           TIMESTAMPTZ,
    is_deleted           BOOLEAN       NOT NULL DEFAULT FALSE,
    PRIMARY KEY (job_card_id, task_no),
    CONSTRAINT chk_task_assignment CHECK (
        (mechanic_id IS NULL AND mechanic_assigned_by IS NULL AND mechanic_assigned_at IS NULL)
        OR (mechanic_id IS NOT NULL AND mechanic_assigned_by IS NOT NULL AND mechanic_assigned_at IS NOT NULL)),
    CONSTRAINT chk_task_actual CHECK (status <> 'COMPLETED' OR actual_hours IS NOT NULL)
);

CREATE INDEX ix_job_task_mechanic ON job_task (mechanic_id);

-- M:N "uses" with quantity and unit_price (price frozen when added)
CREATE TABLE job_card_part (
    job_card_id VARCHAR(10)   NOT NULL REFERENCES job_card (job_card_id),
    item_id     VARCHAR(10)   NOT NULL REFERENCES inventory_item (item_id),
    quantity    SMALLINT      NOT NULL CHECK (quantity > 0),
    unit_price  NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
    PRIMARY KEY (job_card_id, item_id)
);

-- Multivalued attribute inspection_photos
CREATE TABLE job_card_photo (
    job_card_id VARCHAR(10)  NOT NULL REFERENCES job_card (job_card_id),
    photo_url   VARCHAR(500) NOT NULL,
    uploaded_at TIMESTAMPTZ  NOT NULL DEFAULT now(),
    PRIMARY KEY (job_card_id, photo_url)
);
