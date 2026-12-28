package lk.autocare.mechanic.dto;

/** The cards on the mechanics page. Jobs are finished job card tasks. */
public record MechanicSummary(
        long totalMechanics,
        long joinedThisQuarter,
        long availableCount,
        long onJobCount,
        long jobsThisMonth,
        long jobsLastMonth) {}
