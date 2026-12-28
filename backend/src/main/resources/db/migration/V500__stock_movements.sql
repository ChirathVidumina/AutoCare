-- =====================================================================
-- V500  Stock movements and low-stock alerts (M5: AC-77, AC-78)
-- Every change to inventory_item.qty_in_stock has one row here.
-- =====================================================================

CREATE SEQUENCE stock_movement_seq;

ALTER TABLE inventory_item
    ADD COLUMN qr_code       VARCHAR(60),
    ADD COLUMN last_alert_at TIMESTAMPTZ;  -- when the item last dropped to its low-stock level

CREATE TABLE stock_movement (
    movement_id   VARCHAR(10)  PRIMARY KEY,  -- 'SM-0001'
    item_id       VARCHAR(10)  NOT NULL REFERENCES inventory_item (item_id),
    movement_type VARCHAR(12)  NOT NULL
                               CHECK (movement_type IN ('RECEIPT', 'ISSUE', 'CONSUMPTION', 'ADJUSTMENT')),
    quantity      INTEGER      NOT NULL,  -- signed: plus adds stock, minus removes it
    balance_after INTEGER      NOT NULL,  -- stock right after this movement was recorded
    movement_date DATE         NOT NULL,
    reference     VARCHAR(60),  -- delivery note, job card number or reason
    notes         VARCHAR(500),
    created_by    VARCHAR(100),  -- shown as "recorded by"
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by    VARCHAR(100),
    updated_at    TIMESTAMPTZ,
    is_deleted    BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_movement_sign CHECK (
        (movement_type = 'RECEIPT' AND quantity > 0)
        OR (movement_type IN ('ISSUE', 'CONSUMPTION') AND quantity < 0)
        OR (movement_type = 'ADJUSTMENT' AND quantity <> 0))
);

CREATE INDEX ix_movement_item ON stock_movement (item_id);
CREATE INDEX ix_movement_date ON stock_movement (movement_date);
