package lk.autocare.auth;

import lk.autocare.user.AppUser;
import lk.autocare.user.LoginAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Loads an account by email for Spring Security's login check. Reads Member A's view
 * v_login_account, so the session already has the person's name.
 */
@Service
@RequiredArgsConstructor
public class AppUserDetailsService implements UserDetailsService {

    private final LoginAccountRepository accounts;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) {
        return accounts.findByEmail(AppUser.normaliseEmail(email))
                .map(a -> new AppUserDetails(a, accounts.findPermissionIds(a.getRoleId())))
                // Spring turns this into BadCredentialsException, so nobody can tell
                // from the answer whether an email has an account.
                .orElseThrow(() -> new UsernameNotFoundException("Unknown account"));
    }
}
