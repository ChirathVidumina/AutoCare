-- =====================================================================
-- V040  Inventory (M5). EER: INVENTORY_ITEM, "categorizes" by CATEGORY.
-- =====================================================================

CREATE TABLE inventory_item (
    item_id         VARCHAR(10)   PRIMARY KEY,  -- 'IT-0001'
    category_id     VARCHAR(10)   NOT NULL REFERENCES category (category_id),
    name            VARCHAR(100)  NOT NULL,
    part_number     VARCHAR(40)   NOT NULL,
    description     TEXT,
    unit_price      NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
    qty_in_stock    INTEGER       NOT NULL DEFAULT 0,
    low_stock_level INTEGER       NOT NULL DEFAULT 5 CHECK (low_stock_level >= 0),
    allow_backorder BOOLEAN       NOT NULL DEFAULT FALSE,
    image_url       VARCHAR(500),
    created_by      VARCHAR(100),
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_by      VARCHAR(100),
    updated_at      TIMESTAMPTZ,
    is_deleted      BOOLEAN       NOT NULL DEFAULT FALSE,
    -- Stock can go below zero only for items that allow back orders
    CONSTRAINT chk_item_stock CHECK (allow_backorder OR qty_in_stock >= 0)
);

CREATE UNIQUE INDEX ux_item_part_number ON inventory_item (upper(part_number)) WHERE NOT is_deleted;
CREATE INDEX ix_item_category ON inventory_item (category_id);
