package lk.autocare.mechanic.dto;

import java.time.Instant;
import java.time.LocalDate;
import lk.autocare.mechanic.Availability;
import lk.autocare.mechanic.MechanicLevel;
import lk.autocare.mechanic.MechanicOverview;
import lk.autocare.mechanic.MechanicStatus;

/**
 * One mechanic.
 *
 * @param status what a person set; use it in the edit form
 * @param availability what to show in lists; ON_JOB while there is unfinished work
 */
public record MechanicResponse(
        String id,
        String name,
        String phone,
        String specialization,
        String qualification,
        MechanicLevel level,
        LocalDate joiningDate,
        MechanicStatus status,
        Availability availability,
        String currentWork,
        long jobsDone,
        long jobsThisMonth,
        long jobsLastMonth,
        Integer timeVsEstimate,
        long liveAssists,
        String createdBy,
        Instant createdAt,
        String updatedBy,
        Instant updatedAt) {

    public static MechanicResponse from(MechanicOverview m) {
        return new MechanicResponse(
                m.getMechanicId(),
                m.getName(),
                m.getPhoneNo(),
                m.getSpecialization(),
                m.getQualification(),
                m.getLevel(),
                m.getJoiningDate(),
                m.getStatus(),
                m.getAvailability(),
                m.getCurrentWork(),
                m.getJobsDone(),
                m.getJobsThisMonth(),
                m.getJobsLastMonth(),
                m.getTimeVsEstimate(),
                m.getLiveAssists(),
                m.getCreatedBy(),
                m.getCreatedAt(),
                m.getUpdatedBy(),
                m.getUpdatedAt());
    }
}
