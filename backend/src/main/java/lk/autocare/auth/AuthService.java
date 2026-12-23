package lk.autocare.auth;

import java.time.Instant;
import lk.autocare.auth.dto.UserProfile;
import lk.autocare.common.error.NotFoundException;
import lk.autocare.user.AppUserRepository;
import lk.autocare.user.LoginAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AppUserRepository users;
    private final LoginAccountRepository accounts;

    @Transactional
    public void recordLogin(String userId) {
        users.recordLogin(userId, Instant.now());
    }

    /** Fresh from the database, so a changed name or phone shows without signing in again. */
    @Transactional(readOnly = true)
    public UserProfile profile(String userId) {
        return accounts.findById(userId)
                .map(UserProfile::from)
                .orElseThrow(() -> new NotFoundException("Account " + userId + " was not found."));
    }
}
