package lk.autocare.auth;

import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import lk.autocare.common.audit.AuditorNamed;
import lk.autocare.user.AccountStatus;
import lk.autocare.user.LoginAccount;
import lombok.Getter;
import org.springframework.security.core.CredentialsContainer;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

/**
 * The logged-in user that Spring Security keeps in the HTTP session.
 *
 * <p>Authorities: ROLE_ADMIN / ROLE_STAFF / ROLE_CUSTOMER (for hasRole) plus each permission from
 * role_permission, e.g. JOBCARD_ASSIGN_MECHANIC (for hasAuthority). It implements Member A's
 * {@link AuditorNamed}, so created_by / updated_by store "Kasun Perera", not an email.
 */
@Getter
public final class AppUserDetails implements UserDetails, CredentialsContainer, AuditorNamed {

    private final String userId;
    private final String email;
    private final String fullName;
    private final String roleId;
    private final AccountStatus accountStatus;
    private final List<String> permissions;
    private String passwordHash; // cleared after login by eraseCredentials()

    public AppUserDetails(LoginAccount account, List<String> permissions) {
        this.userId = account.getUserId();
        this.email = account.getEmail();
        this.fullName = account.displayName();
        this.roleId = account.getRoleId();
        this.accountStatus = account.getAccountStatus();
        this.permissions = List.copyOf(permissions);
        this.passwordHash = account.getPasswordHash();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        List<GrantedAuthority> list = new ArrayList<>();
        list.add(new SimpleGrantedAuthority("ROLE_" + roleId));
        permissions.forEach(p -> list.add(new SimpleGrantedAuthority(p)));
        return list;
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonLocked() {
        return accountStatus != AccountStatus.LOCKED;
    }

    @Override
    public boolean isEnabled() {
        return accountStatus != AccountStatus.DISABLED;
    }

    /** The hash is not needed after login, so it is not kept in the session. */
    @Override
    public void eraseCredentials() {
        this.passwordHash = null;
    }

    @Override
    public String auditorName() {
        return fullName;
    }
}
