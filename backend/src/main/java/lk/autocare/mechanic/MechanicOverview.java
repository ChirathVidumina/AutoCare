package lk.autocare.mechanic;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import java.time.Instant;
import java.time.LocalDate;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;
import org.hibernate.annotations.Subselect;
import org.hibernate.annotations.Synchronize;

/** Read-only mechanic with availability, current work and performance numbers. */
@Entity
@Immutable
@Subselect(MechanicWorkSql.OVERVIEW)
@Synchronize({"mechanic", "job_task", "job_card", "live_assist_session", "vehicle", "staff"})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class MechanicOverview {

    @Id
    @Column(name = "mechanic_id")
    private String mechanicId;

    @Column(name = "name")
    private String name;

    @Column(name = "phone_no")
    private String phoneNo;

    @Column(name = "specialization")
    private String specialization;

    @Column(name = "qualification")
    private String qualification;

    @Enumerated(EnumType.STRING)
    @Column(name = "mechanic_level")
    private MechanicLevel level;

    @Column(name = "joining_date")
    private LocalDate joiningDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private MechanicStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "availability")
    private Availability availability;

    /** "JC-0142 · Task 1, LAS-0087", or null when free. */
    @Column(name = "current_work")
    private String currentWork;

    @Column(name = "jobs_done")
    private Long jobsDone;

    @Column(name = "jobs_this_month")
    private Long jobsThisMonth;

    @Column(name = "jobs_last_month")
    private Long jobsLastMonth;

    /** Percent: -6 means 6 % faster than estimated. Null without finished tasks. */
    @Column(name = "time_vs_estimate")
    private Integer timeVsEstimate;

    @Column(name = "live_assists")
    private Long liveAssists;

    @Column(name = "created_by")
    private String createdBy;

    @Column(name = "created_at")
    private Instant createdAt;

    @Column(name = "updated_by")
    private String updatedBy;

    @Column(name = "updated_at")
    private Instant updatedAt;
}
