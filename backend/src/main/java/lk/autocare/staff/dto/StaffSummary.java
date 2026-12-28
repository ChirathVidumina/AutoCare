package lk.autocare.staff.dto;

import java.time.LocalDate;

/**
 * The cards on the staff page.
 *
 * @param inactiveCount locked and disabled accounts
 * @param latestJoined newest joining date this month, or null when nobody joined
 */
public record StaffSummary(
        long totalStaff,
        long joinedThisQuarter,
        long activeCount,
        long inactiveCount,
        long administratorCount,
        long joinedThisMonth,
        LocalDate latestJoined) {}
