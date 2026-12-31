package lk.autocare.staff.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Body of POST /api/inventory/staff: {@code {"details": {...}, "temporaryPassword": "..."}}. The
 * password is separate, so the edit form can never send one by accident.
 */
public record CreateStaffRequest(
        @NotNull(message = "Staff details are required") @Valid StaffRequest details,
        @NotBlank(message = "Temporary password is required")
                @Size(min = 8, max = 72, message = "Password must have 8 to 72 characters")
                String temporaryPassword) {

    /** Records print their fields; a password must never reach a log line. */
    @Override
    public String toString() {
        return "CreateStaffRequest[details=" + details + ", temporaryPassword=hidden]";
    }
}
