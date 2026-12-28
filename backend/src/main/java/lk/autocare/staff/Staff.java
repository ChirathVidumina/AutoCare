package lk.autocare.staff;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import lk.autocare.common.audit.AuditableEntity;
import lk.autocare.staff.dto.StaffRequest;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.SQLRestriction;

/**
 * Personal and job details of a staff member (V010, V501). The email, password and account status
 * are in app_user with the same ID; {@link StaffMember} reads both together.
 */
@Entity
@Table(name = "staff")
@SQLRestriction("is_deleted = false")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Staff extends AuditableEntity {

    @Id
    @Column(name = "user_id", length = 10)
    private String userId;

    @Column(name = "first_name", nullable = false, length = 50)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 50)
    private String lastName;

    @Column(name = "phone_no", length = 12)
    private String phoneNo;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Enumerated(EnumType.STRING)
    @Column(name = "gender", length = 10)
    private Gender gender;

    @Column(name = "street", length = 150)
    private String street;

    @Column(name = "city", length = 60)
    private String city;

    @Column(name = "department", length = 40)
    private String department;

    /** Job title, for example "Senior Cashier"; not a security role. */
    @Column(name = "job_role", nullable = false, length = 40)
    private String jobRole;

    @Column(name = "joining_date", nullable = false)
    private LocalDate joiningDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "system_role", length = 30)
    private SystemRole systemRole;

    static Staff create(String userId, StaffRequest details) {
        Staff staff = new Staff();
        staff.userId = userId;
        staff.changeDetails(details);
        return staff;
    }

    void changeDetails(StaffRequest d) {
        this.firstName = d.firstName().trim();
        this.lastName = d.lastName().trim();
        this.phoneNo = d.phone();
        this.dateOfBirth = d.dateOfBirth();
        this.gender = d.gender();
        this.street = blankToNull(d.street());
        this.city = blankToNull(d.city());
        this.department = blankToNull(d.department());
        this.jobRole = d.jobTitle().trim();
        this.joiningDate = d.joiningDate();
        this.systemRole = d.systemRole();
    }

    private static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.trim();
    }
}
