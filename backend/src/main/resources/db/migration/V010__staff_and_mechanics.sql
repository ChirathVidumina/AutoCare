-- =====================================================================
-- V010  Staff and mechanics (EER: STAFF subclass of USER, MECHANIC, "manages")
-- Staff detail screens: M5. Mechanics have no login (EER constraint 1).
-- =====================================================================

CREATE TABLE staff (
    user_id       VARCHAR(10)  PRIMARY KEY REFERENCES app_user (user_id),
    first_name    VARCHAR(50)  NOT NULL,
    last_name     VARCHAR(50)  NOT NULL,
    phone_no      VARCHAR(12),  -- +94XXXXXXXXX
    date_of_birth DATE,
    gender        VARCHAR(10)  CHECK (gender IN ('MALE', 'FEMALE', 'OTHER')),
    street        VARCHAR(150),
    city          VARCHAR(60),
    department    VARCHAR(40)  NOT NULL,  -- Front Office, Stores, ...
    job_role      VARCHAR(40)  NOT NULL,  -- job title, not a security role
    joining_date  DATE         NOT NULL,
    manager_id    VARCHAR(10)  REFERENCES staff (user_id),  -- "manages" (1:M)
    created_by    VARCHAR(100),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by    VARCHAR(100),
    updated_at    TIMESTAMPTZ,
    is_deleted    BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_staff_phone CHECK (phone_no IS NULL OR phone_no ~ '^\+94[0-9]{9}$'),
    CONSTRAINT chk_staff_not_own_manager CHECK (manager_id IS NULL OR manager_id <> user_id)
);

CREATE TABLE mechanic (
    mechanic_id    VARCHAR(10)  PRIMARY KEY,  -- 'MEC-0001'
    name           VARCHAR(100) NOT NULL,
    phone_no       VARCHAR(12),
    specialization VARCHAR(60),
    qualification  VARCHAR(100),
    joining_date   DATE         NOT NULL,
    status         VARCHAR(10)  NOT NULL DEFAULT 'ACTIVE'
                                CHECK (status IN ('ACTIVE', 'ON_LEAVE', 'INACTIVE')),
    created_by     VARCHAR(100),
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by     VARCHAR(100),
    updated_at     TIMESTAMPTZ,
    is_deleted     BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_mechanic_phone CHECK (phone_no IS NULL OR phone_no ~ '^\+94[0-9]{9}$')
    -- jobs_completed is derived: count of completed JOB_TASK rows for the mechanic
);
