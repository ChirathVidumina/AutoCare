package lk.autocare.staff.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import lk.autocare.staff.Gender;
import lk.autocare.staff.SystemRole;
import lk.autocare.user.AccountStatus;

/** The staff details on the add and edit forms. */
public record StaffRequest(
        @NotBlank(message = "First name is required")
                @Size(max = 50, message = "First name can have at most 50 characters")
                String firstName,
        @NotBlank(message = "Last name is required")
                @Size(max = 50, message = "Last name can have at most 50 characters")
                String lastName,
        @Past(message = "Date of birth must be in the past") LocalDate dateOfBirth,
        Gender gender,
        @NotBlank(message = "Email is required")
                @Email(message = "Enter a valid email address")
                @Size(max = 150, message = "Email can have at most 150 characters")
                String email,
        @NotBlank(message = "Phone number is required")
                @Pattern(
                        regexp = "\\+947\\d{8}",
                        message = "Enter a Sri Lankan mobile number like +94771234567")
                String phone,
        @Size(max = 150, message = "Street can have at most 150 characters") String street,
        @Size(max = 60, message = "City can have at most 60 characters") String city,
        @NotBlank(message = "Job title is required")
                @Size(max = 40, message = "Job title can have at most 40 characters")
                String jobTitle,
        @Size(max = 40, message = "Department can have at most 40 characters") String department,
        @NotNull(message = "Date of joining is required") LocalDate joiningDate,
        @NotNull(message = "System role is required") SystemRole systemRole,
        @NotNull(message = "Account status is required") AccountStatus accountStatus) {}
