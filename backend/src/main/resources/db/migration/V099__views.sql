-- =====================================================================
-- V099  Read-only views shared by several modules.
-- v_login_account: one row per account with the display name and phone,
-- taken from STAFF or from CUSTOMER (registered customers).
-- Member B's AppUserDetailsService reads this view for login.
-- =====================================================================

CREATE VIEW v_login_account AS
SELECT u.user_id,
       u.email,
       u.password_hash,
       u.role_id,
       u.user_type,
       u.account_status,
       u.auth_provider,
       u.last_login_at,
       COALESCE(s.first_name || ' ' || s.last_name,
                c.first_name || ' ' || c.last_name) AS full_name,
       COALESCE(s.phone_no, c.phone_no) AS phone_no,
       rc.customer_id
FROM app_user u
LEFT JOIN staff s ON s.user_id = u.user_id AND NOT s.is_deleted
LEFT JOIN registered_customer rc ON rc.user_id = u.user_id AND NOT rc.is_deleted
LEFT JOIN customer c ON c.customer_id = rc.customer_id AND NOT c.is_deleted
WHERE NOT u.is_deleted;
