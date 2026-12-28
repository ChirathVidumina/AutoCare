package lk.autocare.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import java.time.Instant;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.Subselect;
import org.hibernate.annotations.Synchronize;

/**
 * Read-only account with the person's name and phone, from Member A's view v_login_account
 * (V099). Used for login, /api/auth/me and the users list. Never saved.
 *
 * <p>{@code @Subselect} instead of {@code @Table}: Hibernate does not schema-validate a
 * subselect, so {@code ddl-auto: validate} cannot fail on the view. {@code @Synchronize} makes
 * Hibernate flush pending changes to these tables before it reads the view.
 */
@Entity
@Immutable
@Subselect("SELECT * FROM v_login_account")
@Synchronize({"app_user", "staff", "customer", "registered_customer"})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LoginAccount {

    @Id
    @Column(name = "user_id")
    private String userId;

    @Column(name = "email")
    private String email;

    @Column(name = "password_hash")
    private String passwordHash;

    @Column(name = "role_id")
    private String roleId;

    @Enumerated(EnumType.STRING)
    @Column(name = "user_type")
    private UserType userType;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_status")
    private AccountStatus accountStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "auth_provider")
    private AuthProvider authProvider;

    @Column(name = "last_login_at")
    private Instant lastLoginAt;

    /** "Kasun Perera"; null if the staff or customer row has not been created yet. */
    @Column(name = "full_name")
    private String fullName;

    @Column(name = "phone_no")
    private String phoneNo;

    /** CUS-0001 for registered customers, otherwise null. */
    @Column(name = "customer_id")
    private String customerId;

    /** The name to show; falls back to the email when the profile row is missing. */
    public String displayName() {
        return fullName != null ? fullName : email;
    }
}
