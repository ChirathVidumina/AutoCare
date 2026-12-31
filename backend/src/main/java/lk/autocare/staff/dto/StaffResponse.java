package lk.autocare.staff.dto;

import java.time.Instant;
import java.time.LocalDate;
import lk.autocare.staff.Gender;
import lk.autocare.staff.StaffMember;
import lk.autocare.staff.SystemRole;
import lk.autocare.user.AccountStatus;

/** One staff member. Never contains the password or its hash. */
public record StaffResponse(
        String id,
        String firstName,
        String lastName,
        LocalDate dateOfBirth,
        Gender gender,
        String email,
        String phone,
        String street,
        String city,
        String jobTitle,
        String department,
        LocalDate joiningDate,
        SystemRole systemRole,
        AccountStatus accountStatus,
        Instant lastLoginAt,
        long jobCardCount,
        long customerCount,
        String createdBy,
        Instant createdAt,
        String updatedBy,
        Instant updatedAt) {

    public static StaffResponse from(StaffMember s) {
        return new StaffResponse(
                s.getUserId(),
                s.getFirstName(),
                s.getLastName(),
                s.getDateOfBirth(),
                s.getGender(),
                s.getEmail(),
                s.getPhoneNo(),
                s.getStreet(),
                s.getCity(),
                s.getJobRole(),
                s.getDepartment(),
                s.getJoiningDate(),
                s.getSystemRole(),
                s.getAccountStatus(),
                s.getLastLoginAt(),
                s.getJobCardCount(),
                s.getCustomerCount(),
                s.getCreatedBy(),
                s.getCreatedAt(),
                s.getUpdatedBy(),
                s.getUpdatedAt());
    }
}
