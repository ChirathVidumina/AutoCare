package lk.autocare.mechanic.dto;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * One piece of work of a mechanic.
 *
 * @param kind JOB_TASK, JOB_LEAD (lead mechanic of an open job card) or LIVE_ASSIST
 * @param reference job card or live assist number
 * @param taskNo only for JOB_TASK
 * @param estHours null for live assists
 * @param completedAt null while the work is still open
 */
public record MechanicWork(
        String kind,
        String reference,
        Integer taskNo,
        String vehicle,
        String work,
        String assignedBy,
        Instant assignedAt,
        BigDecimal estHours,
        BigDecimal actualHours,
        Instant completedAt) {}
