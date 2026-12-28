-- =====================================================================
-- V020  Customers and vehicles (M2)
-- EER: CUSTOMER with disjoint, total specialization into WALK_IN_CUSTOMER
-- and REGISTERED_CUSTOMER (shared subclass of USER), VEHICLE, "owns", "adds".
-- =====================================================================

CREATE TABLE customer (
    customer_id   VARCHAR(10)  PRIMARY KEY,  -- 'CUS-0001'
    first_name    VARCHAR(50)  NOT NULL,
    last_name     VARCHAR(50)  NOT NULL,
    phone_no      VARCHAR(12)  NOT NULL,  -- stored as +94XXXXXXXXX
    street        VARCHAR(150),
    city          VARCHAR(60),
    customer_type VARCHAR(10)  NOT NULL CHECK (customer_type IN ('WALK_IN', 'REGISTERED')),
    created_by    VARCHAR(100),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by    VARCHAR(100),
    updated_at    TIMESTAMPTZ,
    is_deleted    BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_customer_phone CHECK (phone_no ~ '^\+94[0-9]{9}$')
);

CREATE UNIQUE INDEX ux_customer_phone ON customer (phone_no) WHERE NOT is_deleted;
CREATE INDEX ix_customer_name ON customer (lower(last_name), lower(first_name));

CREATE TABLE walk_in_customer (
    customer_id       VARCHAR(10)  PRIMARY KEY REFERENCES customer (customer_id),
    contact_email     VARCHAR(150),  -- optional, not a login
    added_date        DATE         NOT NULL DEFAULT CURRENT_DATE,
    added_by_staff_id VARCHAR(10)  NOT NULL REFERENCES staff (user_id),  -- "adds" (total)
    created_by        VARCHAR(100),
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by        VARCHAR(100),
    updated_at        TIMESTAMPTZ,
    is_deleted        BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_walkin_email CHECK (contact_email IS NULL OR contact_email = lower(contact_email))
);

CREATE TABLE registered_customer (
    customer_id     VARCHAR(10)  PRIMARY KEY REFERENCES customer (customer_id),
    user_id         VARCHAR(10)  NOT NULL UNIQUE REFERENCES app_user (user_id),
    registered_date DATE         NOT NULL DEFAULT CURRENT_DATE,
    created_by      VARCHAR(100),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by      VARCHAR(100),
    updated_at      TIMESTAMPTZ,
    is_deleted      BOOLEAN      NOT NULL DEFAULT FALSE
);

CREATE TABLE vehicle (
    vehicle_id        VARCHAR(10)  PRIMARY KEY,  -- 'VEH-0001'
    customer_id       VARCHAR(10)  NOT NULL REFERENCES customer (customer_id),  -- "owns" (total)
    license_plate     VARCHAR(15)  NOT NULL,  -- 'WP CAB-4521'
    vin               VARCHAR(17),  -- exactly 17 characters (CHECK below)
    make              VARCHAR(40)  NOT NULL,
    model             VARCHAR(40)  NOT NULL,
    manufactured_year SMALLINT,
    engine_type       VARCHAR(40),
    fuel_type         VARCHAR(10)  NOT NULL CHECK (fuel_type IN ('PETROL', 'DIESEL', 'HYBRID', 'ELECTRIC')),
    transmission      VARCHAR(10)  NOT NULL CHECK (transmission IN ('AUTO', 'MANUAL')),
    image_url         VARCHAR(500),  -- registered customers only (app)
    created_by        VARCHAR(100),
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by        VARCHAR(100),
    updated_at        TIMESTAMPTZ,
    is_deleted        BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_vehicle_plate_upper CHECK (license_plate = upper(license_plate)),
    CONSTRAINT chk_vehicle_vin CHECK (vin IS NULL OR vin ~ '^[A-HJ-NPR-Z0-9]{17}$'),
    CONSTRAINT chk_vehicle_year CHECK (manufactured_year IS NULL OR manufactured_year BETWEEN 1950 AND 2100)
);

CREATE UNIQUE INDEX ux_vehicle_plate ON vehicle (license_plate) WHERE NOT is_deleted;
CREATE UNIQUE INDEX ux_vehicle_vin ON vehicle (vin) WHERE vin IS NOT NULL AND NOT is_deleted;
CREATE INDEX ix_vehicle_customer ON vehicle (customer_id);
