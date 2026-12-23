-- =====================================================================
-- V002  User accounts (EER: USER, "assigned" to ROLE)
-- Table is called app_user because USER is a reserved word in PostgreSQL.
-- Names and phone numbers live in STAFF (V010) or CUSTOMER (V020),
-- because the EER makes STAFF and REGISTERED_CUSTOMER subclasses of USER.
-- =====================================================================

CREATE TABLE app_user (
    user_id        VARCHAR(10)  PRIMARY KEY,  -- 'USR-0001'
    email          VARCHAR(150) NOT NULL,
    password_hash  VARCHAR(100),  -- BCrypt; NULL for Google sign-in
    user_type      VARCHAR(10)  NOT NULL CHECK (user_type IN ('STAFF', 'CUSTOMER')),
    role_id        VARCHAR(20)  NOT NULL REFERENCES role (role_id),
    account_status VARCHAR(10)  NOT NULL DEFAULT 'ACTIVE'
                                CHECK (account_status IN ('ACTIVE', 'LOCKED', 'DISABLED')),
    auth_provider  VARCHAR(10)  NOT NULL DEFAULT 'LOCAL'
                                CHECK (auth_provider IN ('LOCAL', 'GOOGLE')),
    last_login_at  TIMESTAMPTZ,
    created_by     VARCHAR(100),
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by     VARCHAR(100),
    updated_at     TIMESTAMPTZ,
    is_deleted     BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_user_email_lower CHECK (email = lower(email)),
    CONSTRAINT chk_user_local_password CHECK (auth_provider <> 'LOCAL' OR password_hash IS NOT NULL)
);

-- Unique among accounts that are not archived
CREATE UNIQUE INDEX ux_app_user_email ON app_user (email) WHERE NOT is_deleted;
CREATE INDEX ix_app_user_role ON app_user (role_id);
