package lk.autocare.user;

import java.util.Locale;
import lk.autocare.common.error.BusinessRuleException;
import lk.autocare.common.error.ConflictException;
import lk.autocare.common.error.NotFoundException;
import lk.autocare.common.id.CodeGenerator;
import lk.autocare.common.id.CodeType;
import lk.autocare.common.paging.PageRequests;
import lk.autocare.common.paging.PageResponse;
import lk.autocare.user.dto.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Accounts: the reference slice every module copies (service rules, NotFound / Conflict /
 * BusinessRule exceptions, paging with Member A's PageRequests and PageResponse).
 *
 * <p>{@link #createLocalAccount} is the one shared way to make a login account. M5 calls it
 * when adding a staff member; M1 calls it for customer sign-up. They then insert their own
 * staff or registered_customer row with the returned user ID, in the same transaction.
 */
@Service
@RequiredArgsConstructor
public class UserService {

    private final AppUserRepository users;
    private final LoginAccountRepository accounts;
    private final PasswordEncoder passwordEncoder;
    private final CodeGenerator codes;

    @Transactional(readOnly = true)
    public PageResponse<UserResponse> list(String search, String roleId, int page, int size) {
        String pattern =
                (search == null || search.isBlank())
                        ? ""
                        : "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
        String role = (roleId == null || roleId.isBlank()) ? "" : roleId.trim().toUpperCase(Locale.ROOT);
        var pageable = PageRequests.of(page, size, Sort.by("userId"));
        return PageResponse.of(accounts.search(role, pattern, pageable), UserResponse::from);
    }

    @Transactional(readOnly = true)
    public UserResponse get(String userId) {
        return accounts.findById(userId)
                .map(UserResponse::from)
                .orElseThrow(() -> new NotFoundException("User " + userId + " was not found."));
    }

    /** Lock, disable or re-activate an account. Admins can't lock themselves out. */
    @Transactional
    public UserResponse changeStatus(String userId, AccountStatus status, String currentUserId) {
        if (userId.equals(currentUserId) && status != AccountStatus.ACTIVE) {
            throw new BusinessRuleException("You can't lock or disable your own account.");
        }
        AppUser user =
                users.findById(userId)
                        .orElseThrow(() -> new NotFoundException("User " + userId + " was not found."));
        user.changeStatus(status);
        users.flush();
        return get(userId); // @Synchronize on LoginAccount flushes the change before this read
    }

    /**
     * Creates an email-and-password account and returns its ID (USR-0005). Call it inside the
     * caller's @Transactional method, then insert the staff or registered_customer row.
     */
    @Transactional
    public String createLocalAccount(
            String email, String rawPassword, UserType userType, String roleId) {
        String normalised = AppUser.normaliseEmail(email);
        if (users.existsByEmail(normalised)) {
            throw new ConflictException("An account with the email " + normalised + " already exists.");
        }
        String userId = codes.next(CodeType.USER);
        users.save(
                AppUser.createLocal(
                        userId, normalised, passwordEncoder.encode(rawPassword), userType, roleId));
        return userId;
    }

    /** Changes the login side of a staff member: email, ADMIN or STAFF, and account status. */
    @Transactional
    public void updateStaffLogin(
            String userId, String email, String roleId, AccountStatus status) {
        String normalised = AppUser.normaliseEmail(email);
        if (users.existsByEmailAndUserIdNot(normalised, userId)) {
            throw new ConflictException("An account with the email " + normalised + " already exists.");
        }
        AppUser user = find(userId);
        user.changeLogin(normalised, roleId);
        user.changeStatus(status);
    }

    /** Sets a new temporary password; the old one stops working. */
    @Transactional
    public void resetPassword(String userId, String rawPassword) {
        find(userId).changePasswordHash(passwordEncoder.encode(rawPassword));
    }

    /** Archives the login, so the person can't sign in and the email can be used again. */
    @Transactional
    public void archiveAccount(String userId) {
        AppUser user = find(userId);
        user.changeStatus(AccountStatus.DISABLED);
        user.markDeleted();
    }

    private AppUser find(String userId) {
        return users.findById(userId)
                .orElseThrow(() -> new NotFoundException("User " + userId + " was not found."));
    }
}
