package lk.autocare.auth.dto;

import lk.autocare.user.LoginAccount;

/**
 * Matches the frontend type in src/types/authentication.ts:
 * { id, name, email, role, avatarUrl?, phone? }.
 */
public record UserProfile(
        String id, String name, String email, String role, String avatarUrl, String phone) {

    public static UserProfile from(LoginAccount a) {
        // No avatar column in the EER yet, so avatarUrl is always null for now
        return new UserProfile(
                a.getUserId(), a.displayName(), a.getEmail(), a.getRoleId(), null, a.getPhoneNo());
    }
}
