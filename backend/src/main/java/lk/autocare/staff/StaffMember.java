package lk.autocare.staff;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import java.time.Instant;
import java.time.LocalDate;
import lk.autocare.user.AccountStatus;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.Subselect;
import org.hibernate.annotations.Synchronize;

/** Read-only staff member: staff details, login account and work counts in one row. */
@Entity
@Immutable
@Subselect(
        """
        SELECT s.user_id, s.first_name, s.last_name, s.first_name || ' ' || s.last_name AS full_name,
               u.email, s.phone_no, s.date_of_birth, s.gender, s.street, s.city, s.department,
               s.job_role, s.joining_date, s.system_role, u.account_status, u.last_login_at,
               (SELECT count(*) FROM job_card j
                WHERE j.created_by_staff_id = s.user_id AND NOT j.is_deleted) AS job_card_count,
               (SELECT count(DISTINCT v.customer_id) FROM job_card j
                JOIN vehicle v ON v.vehicle_id = j.vehicle_id
                WHERE j.created_by_staff_id = s.user_id AND NOT j.is_deleted) AS customer_count,
               s.created_by, s.created_at, s.updated_by, s.updated_at
        FROM staff s
        JOIN app_user u ON u.user_id = s.user_id AND NOT u.is_deleted
        WHERE NOT s.is_deleted
        """)
@Synchronize({"staff", "app_user", "job_card", "vehicle"})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class StaffMember {

    @Id
    @Column(name = "user_id")
    private String userId;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @Column(name = "full_name")
    private String fullName;

    @Column(name = "email")
    private String email;

    @Column(name = "phone_no")
    private String phoneNo;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Enumerated(EnumType.STRING)
    @Column(name = "gender")
    private Gender gender;

    @Column(name = "street")
    private String street;

    @Column(name = "city")
    private String city;

    @Column(name = "department")
    private String department;

    @Column(name = "job_role")
    private String jobRole;

    @Column(name = "joining_date")
    private LocalDate joiningDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "system_role")
    private SystemRole systemRole;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_status")
    private AccountStatus accountStatus;

    @Column(name = "last_login_at")
    private Instant lastLoginAt;

    @Column(name = "job_card_count")
    private Long jobCardCount;

    /** Different customers on the job cards this person opened. */
    @Column(name = "customer_count")
    private Long customerCount;

    @Column(name = "created_by")
    private String createdBy;

    @Column(name = "created_at")
    private Instant createdAt;

    @Column(name = "updated_by")
    private String updatedBy;

    @Column(name = "updated_at")
    private Instant updatedAt;
}
