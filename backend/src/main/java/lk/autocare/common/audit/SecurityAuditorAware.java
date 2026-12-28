package lk.autocare.common.audit;

import java.util.Optional;
import org.springframework.data.domain.AuditorAware;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/** Tells Spring Data who is saving: the logged-in user's name, or "system". */
@Component("auditorAware")
public class SecurityAuditorAware implements AuditorAware<String> {

    static final String SYSTEM = "system";

    @Override
    public Optional<String> getCurrentAuditor() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null
                || !auth.isAuthenticated()
                || auth instanceof AnonymousAuthenticationToken) {
            return Optional.of(SYSTEM);
        }
        if (auth.getPrincipal() instanceof AuditorNamed named) {
            return Optional.of(named.auditorName());
        }
        return Optional.of(auth.getName());
    }
}
