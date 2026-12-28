package lk.autocare.staff;

/**
 * The six staff roles (staff.system_role, V501). The job title is separate free text. Mechanics
 * are not staff: they have no login.
 */
public enum SystemRole {
    ADMINISTRATOR,
    SERVICE_MANAGER,
    SERVICE_ADVISOR,
    CASHIER,
    STORE_KEEPER,
    CUSTOMER_SUPPORT_OFFICER;

    /** The login role in the role table (V001) that Spring Security uses. */
    public String loginRoleId() {
        return this == ADMINISTRATOR ? "ADMIN" : "STAFF";
    }
}
