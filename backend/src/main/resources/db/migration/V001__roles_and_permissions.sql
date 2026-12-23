-- =====================================================================
-- V001  Roles and permissions (EER: ROLE, PERMISSION, "grants")
-- Owner: shared base (Member A). Reference data, needed in every environment.
-- Every business table has the EER audit_info columns:
--   created_by, created_at, updated_by, updated_at, is_deleted
-- =====================================================================

CREATE TABLE role (
    role_id     VARCHAR(20)  PRIMARY KEY,  -- 'ADMIN', used by Spring as ROLE_ADMIN
    role_name   VARCHAR(50)  NOT NULL UNIQUE,  -- shown in the UI
    description TEXT,
    created_by  VARCHAR(100),
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by  VARCHAR(100),
    updated_at  TIMESTAMPTZ,
    is_deleted  BOOLEAN      NOT NULL DEFAULT FALSE
);

CREATE TABLE permission (
    permission_id   VARCHAR(50)  PRIMARY KEY,  -- 'JOBCARD_ASSIGN_MECHANIC'
    permission_name VARCHAR(100) NOT NULL,
    module          VARCHAR(30)  NOT NULL,
    description     TEXT,
    created_by      VARCHAR(100),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_by      VARCHAR(100),
    updated_at      TIMESTAMPTZ,
    is_deleted      BOOLEAN      NOT NULL DEFAULT FALSE
);

-- M:N relationship "grants"
CREATE TABLE role_permission (
    role_id       VARCHAR(20) NOT NULL REFERENCES role (role_id),
    permission_id VARCHAR(50) NOT NULL REFERENCES permission (permission_id),
    PRIMARY KEY (role_id, permission_id)
);

INSERT INTO role (role_id, role_name, description, created_by) VALUES
    ('ADMIN',    'Administrator', 'Full access to the admin panel',                       'system'),
    ('STAFF',    'Staff',         'Front office, cashier and stores staff',               'system'),
    ('CUSTOMER', 'Customer',      'Registered customer using the Auto Care customer app', 'system');

INSERT INTO permission (permission_id, permission_name, module, created_by) VALUES
    ('CUSTOMER_EDIT_REGISTERED', 'Edit registered customers',    'CUSTOMERS', 'system'),
    ('JOBCARD_ASSIGN_MECHANIC',  'Assign mechanics',             'JOB_CARDS', 'system'),
    ('JOBCARD_CANCEL',           'Cancel job cards',             'JOB_CARDS', 'system'),
    ('CATALOGUE_MANAGE',         'Manage the service catalogue', 'CATALOGUE', 'system'),
    ('INVOICE_MANAGE',           'Create and edit invoices',     'BILLING',   'system'),
    ('INVENTORY_MANAGE',         'Manage inventory',             'INVENTORY', 'system'),
    ('STAFF_MANAGE',             'Manage staff accounts',        'STAFF',     'system'),
    ('SETTINGS_MANAGE',          'Change centre settings',       'SETTINGS',  'system'),
    ('REVIEW_MODERATE',          'Hide customer reviews',        'CATALOGUE', 'system');

INSERT INTO role_permission (role_id, permission_id)
SELECT 'ADMIN', permission_id FROM permission;

INSERT INTO role_permission (role_id, permission_id) VALUES
    ('STAFF', 'JOBCARD_ASSIGN_MECHANIC'),
    ('STAFF', 'INVOICE_MANAGE');
