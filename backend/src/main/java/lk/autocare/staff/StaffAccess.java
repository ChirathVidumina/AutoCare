package lk.autocare.staff;

import lk.autocare.auth.AppUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

/**
 * Rules that depend on the staff role, for {@code @PreAuthorize("@staffAccess...")}. The login role
 * is only ADMIN or STAFF, which can't tell a store keeper from a cashier.
 */
@Component("staffAccess")
@RequiredArgsConstructor
public class StaffAccess {

    private final StaffRepository staff;

    /** Administrators (permission INVENTORY_MANAGE) and store keepers. */
    public boolean canManageInventory(Authentication auth) {
        boolean permitted =
                auth.getAuthorities().stream()
                        .anyMatch(a -> "INVENTORY_MANAGE".equals(a.getAuthority()));
        return permitted
                || (auth.getPrincipal() instanceof AppUserDetails me
                        && staff.existsByUserIdAndSystemRole(
                                me.getUserId(), SystemRole.STORE_KEEPER));
    }
}
