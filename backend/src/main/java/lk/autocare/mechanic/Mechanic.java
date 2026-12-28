package lk.autocare.mechanic;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import lk.autocare.common.audit.AuditableEntity;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.SQLRestriction;

/** One mechanic (V010, V502). Write side; lists read {@link MechanicOverview}. */
@Entity
@Table(name = "mechanic")
@SQLRestriction("is_deleted = false")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Mechanic extends AuditableEntity {

    @Id
    @Column(name = "mechanic_id", length = 10)
    private String mechanicId;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "phone_no", length = 12)
    private String phoneNo;

    /** A {@link Specialization} label. */
    @Column(name = "specialization", length = 60)
    private String specialization;

    @Column(name = "qualification", length = 100)
    private String qualification;

    @Enumerated(EnumType.STRING)
    @Column(name = "mechanic_level", nullable = false, length = 10)
    private MechanicLevel level;

    @Column(name = "joining_date", nullable = false)
    private LocalDate joiningDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 10)
    private MechanicStatus status;

    static Mechanic create(String mechanicId) {
        Mechanic mechanic = new Mechanic();
        mechanic.mechanicId = mechanicId;
        return mechanic;
    }

    void changeDetails(
            String name,
            String phoneNo,
            Specialization specialization,
            String qualification,
            MechanicLevel level,
            LocalDate joiningDate) {
        this.name = name;
        this.phoneNo = phoneNo;
        this.specialization = specialization.label();
        this.qualification = qualification;
        this.level = level;
        this.joiningDate = joiningDate;
    }

    void changeStatus(MechanicStatus status) {
        this.status = status;
    }
}
