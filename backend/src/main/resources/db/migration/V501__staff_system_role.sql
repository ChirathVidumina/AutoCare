-- =====================================================================
-- V501  Staff system role (M5: AC-79)
-- The login role stays ADMIN / STAFF (role table, V001). system_role is one of
-- the six staff roles from the design; ADMINISTRATOR signs in as ADMIN, the
-- other five as STAFF. The new design has no department, so it is optional.
-- =====================================================================

ALTER TABLE staff
    ADD COLUMN system_role VARCHAR(30)
        CHECK (system_role IN ('ADMINISTRATOR', 'SERVICE_MANAGER', 'SERVICE_ADVISOR', 'CASHIER',
                               'STORE_KEEPER', 'CUSTOMER_SUPPORT_OFFICER')),
    ALTER COLUMN department DROP NOT NULL;

-- Staff who already exist: use the login role first, then the job title
UPDATE staff s
SET system_role = CASE
        WHEN u.role_id = 'ADMIN' THEN 'ADMINISTRATOR'
        WHEN s.job_role = 'Service Manager' THEN 'SERVICE_MANAGER'
        WHEN s.job_role = 'Cashier' THEN 'CASHIER'
        WHEN s.job_role = 'Store Keeper' THEN 'STORE_KEEPER'
        ELSE 'SERVICE_ADVISOR'
    END
FROM app_user u
WHERE u.user_id = s.user_id AND s.system_role IS NULL;
