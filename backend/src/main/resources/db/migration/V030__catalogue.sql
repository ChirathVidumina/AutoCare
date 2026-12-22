-- =====================================================================
-- V030  Service catalogue (M3)
-- EER: CATEGORY, SERVICE, PACKAGE, "contains" (quantity), CUSTOMER_PACKAGE,
-- CUSTOMER_PACKAGE_ITEM, "built for" (custom packages).
-- CATEGORY also groups INVENTORY_ITEM (V040), so it has a type.
-- =====================================================================

CREATE TABLE category (
    category_id VARCHAR(10)  PRIMARY KEY,  -- 'CAT-0001'
    name        VARCHAR(60)  NOT NULL,
    type        VARCHAR(10)  NOT NULL CHECK (type IN ('SERVICE', 'INVENTORY')),
    description TEXT,
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    created_by  VARCHAR(100),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by  VARCHAR(100),
    updated_at  TIMESTAMPTZ,
    is_deleted  BOOLEAN      NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX ux_category_name ON category (type, lower(name)) WHERE NOT is_deleted;

CREATE TABLE service (
    service_id      VARCHAR(10)   PRIMARY KEY,  -- 'SRV-0001'
    category_id     VARCHAR(10)   NOT NULL REFERENCES category (category_id),  -- "categorizes" (total)
    name            VARCHAR(100)  NOT NULL,
    description     TEXT,
    base_price      NUMERIC(12,2) NOT NULL CHECK (base_price >= 0),
    est_duration    SMALLINT      NOT NULL CHECK (est_duration > 0),  -- minutes
    warranty_months SMALLINT      NOT NULL DEFAULT 0 CHECK (warranty_months >= 0),
    image_url       VARCHAR(500),
    is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
    created_by      VARCHAR(100),
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_by      VARCHAR(100),
    updated_at      TIMESTAMPTZ,
    is_deleted      BOOLEAN       NOT NULL DEFAULT FALSE
);

CREATE UNIQUE INDEX ux_service_name ON service (lower(name)) WHERE NOT is_deleted;
CREATE INDEX ix_service_category ON service (category_id);

CREATE TABLE package (
    package_id            VARCHAR(10)   PRIMARY KEY,  -- 'PKG-0001'
    name                  VARCHAR(100)  NOT NULL,
    package_type          VARCHAR(10)   NOT NULL CHECK (package_type IN ('STANDARD', 'CUSTOM')),
    description           TEXT,
    price                 NUMERIC(12,2) CHECK (price > 0),  -- set manually (constraint 20)
    validity_days         SMALLINT      NOT NULL CHECK (validity_days > 0),
    is_active             BOOLEAN       NOT NULL DEFAULT TRUE,
    built_for_customer_id VARCHAR(10)   REFERENCES registered_customer (customer_id),  -- "built for"
    request_status        VARCHAR(12)   CHECK (request_status IN ('REQUESTED', 'PRICE_READY', 'ACCEPTED', 'DECLINED')),
    offer_valid_until     DATE,
    customer_note         TEXT,
    staff_note            TEXT,
    created_by            VARCHAR(100),
    created_at            TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_by            VARCHAR(100),
    updated_at            TIMESTAMPTZ,
    is_deleted            BOOLEAN       NOT NULL DEFAULT FALSE,
    -- A custom package is built for exactly one registered customer and has a request status
    CONSTRAINT chk_package_custom CHECK (
        (package_type = 'STANDARD' AND built_for_customer_id IS NULL AND request_status IS NULL)
        OR (package_type = 'CUSTOM' AND built_for_customer_id IS NOT NULL AND request_status IS NOT NULL)),
    -- A standard package always has a price; a custom one gets it at PRICE_READY
    CONSTRAINT chk_package_price CHECK (
        price IS NOT NULL OR (package_type = 'CUSTOM' AND request_status = 'REQUESTED'))
);

-- M:N "contains" with quantity
CREATE TABLE package_item (
    package_id VARCHAR(10) NOT NULL REFERENCES package (package_id),
    service_id VARCHAR(10) NOT NULL REFERENCES service (service_id),
    quantity   SMALLINT    NOT NULL CHECK (quantity > 0),
    PRIMARY KEY (package_id, service_id)
);

-- One row per package purchase (constraint 5)
CREATE TABLE customer_package (
    customer_package_id VARCHAR(10)  PRIMARY KEY,  -- 'CPK-0001'
    customer_id         VARCHAR(10)  NOT NULL REFERENCES registered_customer (customer_id),
    package_id          VARCHAR(10)  NOT NULL REFERENCES package (package_id),
    purchase_date       DATE         NOT NULL DEFAULT CURRENT_DATE,
    expiry_date         DATE         NOT NULL,
    status              VARCHAR(10)  NOT NULL DEFAULT 'ACTIVE'
                                     CHECK (status IN ('ACTIVE', 'USED_UP', 'EXPIRED', 'CANCELLED')),
    created_by          VARCHAR(100),
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by          VARCHAR(100),
    updated_at          TIMESTAMPTZ,
    is_deleted          BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_cpkg_dates CHECK (expiry_date >= purchase_date)
);

CREATE INDEX ix_customer_package_customer ON customer_package (customer_id);

-- Weak entity: usage per service inside one purchase
CREATE TABLE customer_package_item (
    customer_package_id VARCHAR(10)  NOT NULL REFERENCES customer_package (customer_package_id),
    service_id          VARCHAR(10)  NOT NULL REFERENCES service (service_id),
    qty_total           SMALLINT     NOT NULL CHECK (qty_total > 0),
    qty_used            SMALLINT     NOT NULL DEFAULT 0 CHECK (qty_used >= 0),
    created_by          VARCHAR(100),
    created_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by          VARCHAR(100),
    updated_at          TIMESTAMPTZ,
    is_deleted          BOOLEAN      NOT NULL DEFAULT FALSE,
    PRIMARY KEY (customer_package_id, service_id),
    CONSTRAINT chk_cpkg_item_usage CHECK (qty_used <= qty_total)
);
