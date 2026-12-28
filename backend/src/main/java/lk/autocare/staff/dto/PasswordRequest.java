package lk.autocare.staff.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Body of POST /api/inventory/staff/{id}/reset-password. BCrypt reads at most 72 bytes, so longer
 * passwords are refused.
 */
public record PasswordRequest(
        @NotBlank(message = "Temporary password is required")
                @Size(min = 8, max = 72, message = "Password must have 8 to 72 characters")
                String temporaryPassword) {

    /** Records print their fields; a password must never reach a log line. */
    @Override
    public String toString() {
        return "PasswordRequest[hidden]";
    }
}
