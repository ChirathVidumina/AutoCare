-- =====================================================================
-- V050  Bookings (M4). EER: BOOKING, "makes", "booked for",
-- BOOKING_ITEM ("includes", unit_price), BOOKING_PACKAGE ("redeems").
-- est_total is derived (sum of booking_item.unit_price).
-- =====================================================================

CREATE TABLE booking (
    booking_id    VARCHAR(10)  PRIMARY KEY,  -- 'BKG-0001'
    customer_id   VARCHAR(10)  NOT NULL REFERENCES customer (customer_id),
    vehicle_id    VARCHAR(10)  NOT NULL REFERENCES vehicle (vehicle_id),
    booking_date  DATE         NOT NULL,
    start_time    TIME         NOT NULL,
    end_time      TIME         NOT NULL,
    bay_no        SMALLINT     NOT NULL CHECK (bay_no > 0),
    status        VARCHAR(12)  NOT NULL DEFAULT 'PENDING'
                               CHECK (status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED', 'NO_SHOW')),
    special_notes TEXT,
    cancel_reason TEXT,
    created_by    VARCHAR(100),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by    VARCHAR(100),
    updated_at    TIMESTAMPTZ,
    is_deleted    BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_booking_time CHECK (end_time > start_time),
    CONSTRAINT chk_booking_cancel CHECK (status <> 'CANCELLED' OR cancel_reason IS NOT NULL)
);

-- No two active bookings may share the same date, time slot and bay
CREATE UNIQUE INDEX ux_booking_slot ON booking (booking_date, start_time, bay_no)
    WHERE status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN') AND NOT is_deleted;
CREATE INDEX ix_booking_customer ON booking (customer_id);

-- M:N "includes": directly selected services, price frozen at booking time
CREATE TABLE booking_item (
    booking_id VARCHAR(10)   NOT NULL REFERENCES booking (booking_id),
    service_id VARCHAR(10)   NOT NULL REFERENCES service (service_id),
    unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price >= 0),
    PRIMARY KEY (booking_id, service_id)
);

-- M:N "redeems": a booking uses a package purchase (owner and expiry checked in the service layer)
CREATE TABLE booking_package (
    booking_id          VARCHAR(10) NOT NULL REFERENCES booking (booking_id),
    customer_package_id VARCHAR(10) NOT NULL REFERENCES customer_package (customer_package_id),
    PRIMARY KEY (booking_id, customer_package_id)
);
