package lk.autocare.mechanic.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import lk.autocare.mechanic.MechanicLevel;
import lk.autocare.mechanic.MechanicStatus;

/** Body of POST and PUT /api/inventory/mechanics. */
public record MechanicRequest(
        @NotBlank(message = "Full name is required")
                @Size(max = 100, message = "Full name can have at most 100 characters")
                String name,
        @NotBlank(message = "Phone number is required")
                @Pattern(
                        regexp = "\\+947\\d{8}",
                        message = "Enter a Sri Lankan mobile number like +94712345678")
                String phone,
        @NotBlank(message = "Specialization is required") String specialization,
        @Size(max = 100, message = "Qualification can have at most 100 characters")
                String qualification,
        @NotNull(message = "Level is required") MechanicLevel level,
        @NotNull(message = "Joining date is required") LocalDate joiningDate,
        @NotNull(message = "Status is required") MechanicStatus status) {}
