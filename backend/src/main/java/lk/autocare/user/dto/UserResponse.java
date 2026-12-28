package lk.autocare.user.dto;

import java.time.Instant;
import lk.autocare.user.LoginAccount;

/** One row in the admin users list. Never contains the password hash. */
public record UserResponse(
        String id,
        String name,
        String email,
        String role,
        String type,
        String status,
        String provider,
        String phone,
        String customerId,
        Instant lastLoginAt) {

    public static UserResponse from(LoginAccount a) {
        return new UserResponse(
                a.getUserId(),
                a.displayName(),
                a.getEmail(),
                a.getRoleId(),
                a.getUserType().name(),
                a.getAccountStatus().name(),
                a.getAuthProvider().name(),
                a.getPhoneNo(),
                a.getCustomerId(),
                a.getLastLoginAt());
    }
}
