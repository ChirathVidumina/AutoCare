-- =====================================================================
-- R__dev_seed.sql  Sample data for the dev profile only.
-- A repeatable migration: Flyway runs it again whenever this file changes.
-- Every INSERT uses ON CONFLICT DO NOTHING, so running it again is safe.
-- People, vehicles and amounts match the Figma frames (JC-0146 = LKR 56,168.00).
-- Dev password for every seeded account: ChangeMe@2026 (BCrypt hash below).
-- =====================================================================

-- ---------- Accounts: 3 staff, 1 registered customer ----------
INSERT INTO app_user (user_id, email, password_hash, user_type, role_id, created_by) VALUES
    ('USR-0001', 'admin@autocare.lk',   '$2a$10$sMCbW91meVSEFItd1Zp0GeClXAlc5dUodOSpWJep3L1AZXtozmuJS', 'STAFF',    'ADMIN',    'system'),
    ('USR-0002', 'staff@autocare.lk',   '$2a$10$sMCbW91meVSEFItd1Zp0GeClXAlc5dUodOSpWJep3L1AZXtozmuJS', 'STAFF',    'STAFF',    'system'),
    ('USR-0003', 'cashier@autocare.lk', '$2a$10$sMCbW91meVSEFItd1Zp0GeClXAlc5dUodOSpWJep3L1AZXtozmuJS', 'STAFF',    'STAFF',    'system'),
    ('USR-0004', 'amila.r@gmail.com',   '$2a$10$sMCbW91meVSEFItd1Zp0GeClXAlc5dUodOSpWJep3L1AZXtozmuJS', 'CUSTOMER', 'CUSTOMER', 'system')
ON CONFLICT DO NOTHING;

INSERT INTO staff (
    user_id, first_name, last_name, phone_no, department, job_role, joining_date, manager_id, created_by
) VALUES
    ('USR-0001', 'Kasun',  'Perera',   '+94771112233', 'Management',   'Service Manager', '2020-02-10', NULL,       'system'),
    ('USR-0002', 'Nimali', 'Fernando', '+94712223344', 'Front Office', 'Service Advisor', '2021-06-01', 'USR-0001', 'system'),
    ('USR-0003', 'Ruwan',  'Silva',    '+94763334455', 'Accounts',     'Cashier',         '2022-03-15', 'USR-0001', 'system')
ON CONFLICT DO NOTHING;

INSERT INTO mechanic (mechanic_id, name, phone_no, specialization, qualification, joining_date, created_by) VALUES
    ('MEC-0001', 'Niluka Jorge',   '+94775556677', 'Hybrid & EV Technician', 'NVQ Level 5', '2019-08-01', 'system'),
    ('MEC-0002', 'Chenal Diluk',   '+94716667788', 'General Mechanic',       'NVQ Level 4', '2021-01-11', 'system'),
    ('MEC-0003', 'Chamesha Asiti', '+94787778899', 'Electrical',             'NVQ Level 4', '2022-05-23', 'system')
ON CONFLICT DO NOTHING;

-- ---------- Customers (1 registered, 7 walk-in) ----------
INSERT INTO customer (
    customer_id, first_name, last_name, phone_no, street, city, customer_type, created_by, created_at
) VALUES
    ('CUS-0001', 'Amila',    'Ranathunga', '+94771234567', '14 Temple Road',   'Kandy',      'REGISTERED', 'system',          '2025-03-02 10:00+05:30'),
    ('CUS-0002', 'Nuwan',    'Chinthaka',  '+94714567821', '25 Maradana Road', 'Colombo 10', 'WALK_IN',    'Kasun Perera',    '2026-11-02 09:15+05:30'),
    ('CUS-0003', 'Anura',    'Jayanatha',  '+94772345678', '8 Lake Drive',     'Kurunegala', 'WALK_IN',    'Kasun Perera',    '2026-11-10 11:20+05:30'),
    ('CUS-0004', 'Yohan',    'Thimira',    '+94763456789', '102 Galle Road',   'Panadura',   'WALK_IN',    'Nimali Fernando', '2026-11-18 14:05+05:30'),
    ('CUS-0005', 'Jagath',   'Anura',      '+94754567890', '45 Station Road',  'Gampaha',    'WALK_IN',    'Nimali Fernando', '2026-11-25 08:40+05:30'),
    ('CUS-0006', 'Mahesh',   'Sandaru',    '+94745678901', '3 Hill Street',    'Kegalle',    'WALK_IN',    'Kasun Perera',    '2026-12-01 10:10+05:30'),
    ('CUS-0007', 'Dilani',   'Jayasinghe', '+94786789012', '77 Kandy Road',    'Kadawatha',  'WALK_IN',    'Nimali Fernando', '2026-12-05 15:30+05:30'),
    ('CUS-0008', 'Tharindu', 'Silva',      '+94717890123', '19 Beach Road',    'Matara',     'WALK_IN',    'Kasun Perera',    '2026-12-12 09:00+05:30')
ON CONFLICT DO NOTHING;

INSERT INTO registered_customer (customer_id, user_id, registered_date, created_by) VALUES
    ('CUS-0001', 'USR-0004', '2025-03-02', 'system')
ON CONFLICT DO NOTHING;

INSERT INTO walk_in_customer (customer_id, contact_email, added_date, added_by_staff_id, created_by) VALUES
    ('CUS-0002', 'nuwan.c@gmail.com',  '2026-11-02', 'USR-0001', 'Kasun Perera'),
    ('CUS-0003', NULL,                 '2026-11-10', 'USR-0001', 'Kasun Perera'),
    ('CUS-0004', 'yohan.t@yahoo.com',  '2026-11-18', 'USR-0002', 'Nimali Fernando'),
    ('CUS-0005', NULL,                 '2026-11-25', 'USR-0002', 'Nimali Fernando'),
    ('CUS-0006', 'mahesh.s@gmail.com', '2026-12-01', 'USR-0001', 'Kasun Perera'),
    ('CUS-0007', 'dilani.j@gmail.com', '2026-12-05', 'USR-0002', 'Nimali Fernando'),
    ('CUS-0008', NULL,                 '2026-12-12', 'USR-0001', 'Kasun Perera')
ON CONFLICT DO NOTHING;

INSERT INTO vehicle (
    vehicle_id, customer_id, license_plate, vin, make, model, manufactured_year, engine_type, fuel_type,
    transmission, created_by
) VALUES
    ('VEH-0001', 'CUS-0001', 'WP CAB-4521', 'JTDKBRFU9J3061234', 'Toyota',     'Aqua',    2018, '1.5L Hybrid', 'HYBRID',   'AUTO',   'system'),
    ('VEH-0002', 'CUS-0001', 'CP KX-7712',  NULL,                'Honda',      'Vezel',   2015, '1.5L i-VTEC', 'PETROL',   'AUTO',   'system'),
    ('VEH-0003', 'CUS-0002', 'WP KA-3390',  NULL,                'Suzuki',     'Wagon R', 2012, '0.66L',       'PETROL',   'AUTO',   'Kasun Perera'),
    ('VEH-0004', 'CUS-0003', 'WP CAR-2290', NULL,                'Toyota',     'Axio',    2014, '1.5L',        'PETROL',   'AUTO',   'Kasun Perera'),
    ('VEH-0005', 'CUS-0004', 'WP CBB-7781', NULL,                'Nissan',     'Leaf',    2017, '30 kWh',      'ELECTRIC', 'AUTO',   'Nimali Fernando'),
    ('VEH-0006', 'CUS-0005', 'WP CAE-5520', NULL,                'Mitsubishi', 'Montero', 2011, '3.2L Diesel', 'DIESEL',   'MANUAL', 'Nimali Fernando'),
    ('VEH-0007', 'CUS-0007', 'WP CAD-1190', NULL,                'Honda',      'Fit',     2016, '1.5L Hybrid', 'HYBRID',   'AUTO',   'Nimali Fernando'),
    ('VEH-0008', 'CUS-0006', 'WP KP-3345',  NULL,                'Toyota',     'Premio',  2013, '1.8L',        'PETROL',   'AUTO',   'Kasun Perera'),
    ('VEH-0009', 'CUS-0008', 'SP CBA-6612', NULL,                'Suzuki',     'Swift',   2019, '1.2L',        'PETROL',   'MANUAL', 'Kasun Perera')
ON CONFLICT DO NOTHING;

-- ---------- Catalogue ----------
INSERT INTO category (category_id, name, type, description, created_by) VALUES
    ('CAT-0001', 'Maintenance',          'SERVICE',   'Regular servicing and oil changes',  'system'),
    ('CAT-0002', 'Diagnostics',          'SERVICE',   'Checks and fault finding',           'system'),
    ('CAT-0003', 'Tyres & Alignment',    'SERVICE',   'Alignment, balancing and tyre work', 'system'),
    ('CAT-0004', 'Electrical & A/C',     'SERVICE',   'Electrical and air conditioning',    'system'),
    ('CAT-0005', 'Engine Oil & Filters', 'INVENTORY', 'Oils and filters',                   'system'),
    ('CAT-0006', 'Brakes',               'INVENTORY', 'Brake parts',                        'system'),
    ('CAT-0007', 'Electrical Parts',     'INVENTORY', 'Batteries, plugs and bulbs',         'system'),
    ('CAT-0008', 'Consumables',          'INVENTORY', 'Wipers, grease and tape',            'system')
ON CONFLICT DO NOTHING;

INSERT INTO service (
    service_id, category_id, name, description, base_price, est_duration, warranty_months, created_by
) VALUES
    ('SRV-0001', 'CAT-0001', 'Full Service',                'Complete periodic service with checks', 18500.00, 150, 3, 'system'),
    ('SRV-0002', 'CAT-0003', 'Wheel Alignment',             'Computerised 4-wheel alignment',        4500.00,  45,  1, 'system'),
    ('SRV-0003', 'CAT-0002', 'Hybrid Battery Health Check', 'Hybrid battery test and report',        12500.00, 90,  0, 'system'),
    ('SRV-0004', 'CAT-0001', 'Brake Fluid Flush',           'Replace brake fluid',                   5500.00,  45,  6, 'system'),
    ('SRV-0005', 'CAT-0001', 'Engine Oil & Filter Change',  'Oil and oil filter replacement',        9500.00,  45,  3, 'system'),
    ('SRV-0006', 'CAT-0004', 'A/C Gas Refill',              'Recharge air conditioning gas',         8500.00,  60,  3, 'system')
ON CONFLICT DO NOTHING;

INSERT INTO package (package_id, name, package_type, description, price, validity_days, created_by) VALUES
    ('PKG-0001', 'Annual Care Pack', 'STANDARD', 'Two full services and two alignments in one year', 39900.00, 365, 'system')
ON CONFLICT DO NOTHING;

INSERT INTO package_item (package_id, service_id, quantity) VALUES
    ('PKG-0001', 'SRV-0001', 2),
    ('PKG-0001', 'SRV-0002', 2)
ON CONFLICT DO NOTHING;

-- ---------- Inventory ----------
INSERT INTO inventory_item (
    item_id, category_id, name, part_number, unit_price, qty_in_stock, low_stock_level, created_by
) VALUES
    ('IT-0001', 'CAT-0005', 'Engine oil 0W-20 (4 L)', 'OIL-0W20-4L',     7800.00,  14, 5,  'system'),
    ('IT-0002', 'CAT-0005', 'Oil filter (Toyota)',    'FIL-90915-YZZN1', 1450.00,  20, 5,  'system'),
    ('IT-0003', 'CAT-0005', 'Air filter (Aqua)',      'AIR-17801-21050', 2350.00,  8,  4,  'system'),
    ('IT-0004', 'CAT-0006', 'Brake pads, front',      'BRK-04465-52260', 6500.00,  3,  5,  'system'),
    ('IT-0005', 'CAT-0007', 'Spark plug, iridium',    'SPK-IR-90919',    1850.00,  0,  4,  'system'),
    ('IT-0006', 'CAT-0007', 'Battery 12V 45Ah',       'BAT-12V-45A',     18500.00, 6,  2,  'system'),
    ('IT-0007', 'CAT-0008', 'Wiper blade 24 in',      'WPR-24',          1200.00,  30, 10, 'system')
ON CONFLICT DO NOTHING;

-- ---------- Job cards ----------
-- JC-0143 Amila, completed and invoiced (has a review)
-- JC-0144 Nuwan, completed and invoiced
-- JC-0145 Dilani, open
-- JC-0146 Amila, in progress (matches Figma A04.02)
INSERT INTO job_card (
    job_card_id, vehicle_id, created_by_staff_id, status, priority, issue_description, mileage, fuel_level,
    job_note, lead_mechanic_id, lead_assigned_by, lead_assigned_at, completed_at, created_by, created_at
) VALUES
    ('JC-0143', 'VEH-0002', 'USR-0002', 'INVOICED', 'NORMAL', 'Steering pulls to the left.', 61200, 40, NULL, 'MEC-0002', 'USR-0002', '2026-12-10 09:10+05:30', '2026-12-10 10:30+05:30', 'Nimali Fernando', '2026-12-10 09:00+05:30'),
    ('JC-0144', 'VEH-0003', 'USR-0001', 'INVOICED', 'LOW', 'Regular oil change.', 98450, 55, NULL, 'MEC-0002', 'USR-0001', '2026-12-15 08:45+05:30', '2026-12-15 09:40+05:30', 'Kasun Perera', '2026-12-15 08:30+05:30'),
    ('JC-0145', 'VEH-0007', 'USR-0002', 'OPEN', 'NORMAL', 'A/C is not cooling well.', 72110, 30, NULL, NULL, NULL, NULL, NULL, 'Nimali Fernando', '2026-12-18 08:50+05:30'),
    ('JC-0146', 'VEH-0001', 'USR-0001', 'IN_PROGRESS', 'HIGH', 'Hybrid warning light comes on after 20 minutes of driving. Customer also wants the regular 80,000 km service and wheel alignment.', 84210, 72, 'Check the hybrid battery cooling fan first.', 'MEC-0001', 'USR-0001', '2026-12-18 09:35+05:30', NULL, 'Kasun Perera', '2026-12-18 09:30+05:30')
ON CONFLICT DO NOTHING;

INSERT INTO job_task (
    job_card_id, task_no, service_id, description, status, est_hours, actual_hours, labour_cost, mechanic_id,
    mechanic_assigned_by, mechanic_assigned_at, created_by
) VALUES
    ('JC-0143', 1, 'SRV-0002', 'Wheel Alignment', 'COMPLETED', 0.75, 0.75, 4500.00, 'MEC-0002', 'USR-0002', '2026-12-10 09:10+05:30', 'Nimali Fernando'),
    ('JC-0144', 1, 'SRV-0005', 'Engine Oil & Filter Change', 'COMPLETED', 0.75, 0.70, 9500.00, 'MEC-0002', 'USR-0001', '2026-12-15 08:45+05:30', 'Kasun Perera'),
    ('JC-0145', 1, 'SRV-0006', 'A/C Gas Refill', 'PENDING', 1.00, NULL, 8500.00, NULL, NULL, NULL, 'Nimali Fernando'),
    ('JC-0146', 1, 'SRV-0001', 'Full Service', 'COMPLETED', 2.50, 2.50, 18500.00, 'MEC-0001', 'USR-0001', '2026-12-18 09:35+05:30', 'Kasun Perera'),
    ('JC-0146', 2, 'SRV-0002', 'Wheel Alignment', 'COMPLETED', 0.75, 0.70, 4500.00, 'MEC-0002', 'USR-0001', '2026-12-18 09:35+05:30', 'Kasun Perera'),
    ('JC-0146', 3, 'SRV-0003', 'Hybrid Battery Health Check', 'IN_PROGRESS', 1.50, NULL, 12500.00, 'MEC-0003', 'USR-0001', '2026-12-18 09:35+05:30', 'Kasun Perera')
ON CONFLICT DO NOTHING;

INSERT INTO job_card_part (job_card_id, item_id, quantity, unit_price) VALUES
    ('JC-0144', 'IT-0001', 1, 7800.00),
    ('JC-0144', 'IT-0002', 1, 1450.00),
    ('JC-0146', 'IT-0001', 1, 7800.00),
    ('JC-0146', 'IT-0002', 1, 1450.00),
    ('JC-0146', 'IT-0003', 1, 2350.00)
ON CONFLICT DO NOTHING;

-- ---------- Invoices and payments ----------
-- INV-0001 (JC-0143): subtotal 4,500 + charge 500 = 5,000; VAT 18% = 900.00; total 5,900.00
-- INV-0002 (JC-0144): subtotal 18,750 + charge 500 = 19,250; VAT 18% = 3,465.00; total 22,715.00
INSERT INTO invoice (
    invoice_id, job_card_id, issue_date, due_date, service_charge, discount, tax_amount, status, created_by
) VALUES
    ('INV-0001', 'JC-0143', '2026-12-10', '2026-12-17', 500.00, 0.00, 900.00,  'PAID', 'Ruwan Silva'),
    ('INV-0002', 'JC-0144', '2026-12-15', '2026-12-22', 500.00, 0.00, 3465.00, 'PAID', 'Ruwan Silva')
ON CONFLICT DO NOTHING;

INSERT INTO payment (payment_id, invoice_id, amount, method, paid_at, created_by) VALUES
    ('PAY-0001', 'INV-0001', 5900.00,  'CARD', '2026-12-10 11:00+05:30', 'Ruwan Silva'),
    ('PAY-0002', 'INV-0002', 22715.00, 'CASH', '2026-12-15 10:05+05:30', 'Ruwan Silva')
ON CONFLICT DO NOTHING;

-- ---------- Review ----------
INSERT INTO review (review_id, job_card_id, rating, comment, first_name_only, created_by) VALUES
    ('REV-0001', 'JC-0143', 5, 'Quick and friendly. The car drives straight now.', TRUE, 'Amila Ranathunga')
ON CONFLICT DO NOTHING;

-- ---------- Keep sequences ahead of the seeded codes ----------
SELECT setval('user_seq', GREATEST((SELECT last_value FROM user_seq), 4));
SELECT setval('customer_seq', GREATEST((SELECT last_value FROM customer_seq), 8));
SELECT setval('vehicle_seq', GREATEST((SELECT last_value FROM vehicle_seq), 9));
SELECT setval('mechanic_seq', GREATEST((SELECT last_value FROM mechanic_seq), 3));
SELECT setval('category_seq', GREATEST((SELECT last_value FROM category_seq), 8));
SELECT setval('service_seq', GREATEST((SELECT last_value FROM service_seq), 6));
SELECT setval('package_seq', GREATEST((SELECT last_value FROM package_seq), 1));
SELECT setval('inventory_item_seq', GREATEST((SELECT last_value FROM inventory_item_seq), 7));
SELECT setval('job_card_seq', GREATEST((SELECT last_value FROM job_card_seq), 146));
SELECT setval('invoice_seq', GREATEST((SELECT last_value FROM invoice_seq), 2));
SELECT setval('payment_seq', GREATEST((SELECT last_value FROM payment_seq), 2));
SELECT setval('review_seq', GREATEST((SELECT last_value FROM review_seq), 1));

-- ---------- M5: staff system roles and mechanic specialization (V501, V502) ----------
UPDATE staff SET system_role = 'ADMINISTRATOR'   WHERE user_id = 'USR-0001' AND system_role IS NULL;
UPDATE staff SET system_role = 'SERVICE_ADVISOR' WHERE user_id = 'USR-0002' AND system_role IS NULL;
UPDATE staff SET system_role = 'CASHIER'         WHERE user_id = 'USR-0003' AND system_role IS NULL;
UPDATE mechanic SET specialization = 'Auto Electrician'
WHERE mechanic_id = 'MEC-0003' AND specialization = 'Electrical';
