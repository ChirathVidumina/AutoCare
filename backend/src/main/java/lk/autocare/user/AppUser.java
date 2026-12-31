package lk.autocare.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.Locale;
import lk.autocare.common.audit.AuditableEntity;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.SQLRestriction;

/**
 * One login account (EER: USER), table app_user from Member A's V002. Only login data lives
 * here; names and phone numbers are in staff (M5) or customer (M2), joined by the view
 * v_login_account (see {@link LoginAccount}).
 *
 * <p>Write side: use this entity to create accounts, change status or password, and archive.
 */
@Entity
@Table(name = "app_user")
@SQLRestriction("is_deleted = false")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED) // JPA needs it; others use createLocal()
public class AppUser extends AuditableEntity {

    @Id
    @Column(name = "user_id", length = 10)
    private String userId;

    @Column(name = "email", nullable = false, length = 150)
    private String email;

    @Column(name = "password_hash", length = 100)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "user_type", nullable = false, length = 10)
    private UserType userType;

    /** 'ADMIN', 'STAFF' or 'CUSTOMER': a row in the role table (V001). */
    @Column(name = "role_id", nullable = false, length = 20)
    private String roleId;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_status", nullable = false, length = 10)
    private AccountStatus accountStatus = AccountStatus.ACTIVE;

    @Enumerated(EnumType.STRING)
    @Column(name = "auth_provider", nullable = false, length = 10)
    private AuthProvider authProvider = AuthProvider.LOCAL;

    @Column(name = "last_login_at")
    private Instant lastLoginAt;

    /** A normal email-and-password account. The hash must already be BCrypt. */
    public static AppUser createLocal(
            String userId, String email, String passwordHash, UserType userType, String roleId) {
        AppUser u = new AppUser();
        u.userId = userId;
        u.email = normaliseEmail(email); // V002 checks email = lower(email)
        u.passwordHash = passwordHash;
        u.userType = userType;
        u.roleId = roleId;
        return u;
    }

    public static String normaliseEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public void changeStatus(AccountStatus status) {
        this.accountStatus = status;
    }

    /** The staff form changes email and role together (M5). */
    public void changeLogin(String email, String roleId) {
        this.email = normaliseEmail(email);
        this.roleId = roleId;
    }

    public void changePasswordHash(String newHash) {
        this.passwordHash = newHash;
    }
}
