package lk.autocare.mechanic;

/**
 * Everything a mechanic works on, as one SQL query: job card tasks, open job cards they lead, and
 * live assist sessions. Kept in one place so the list, the profile and the "on a job" rule agree.
 *
 * <p>Columns: mechanic_id, kind, reference, task_no, vehicle, work, assigned_by, assigned_at,
 * est_hours, actual_hours, finished_at, is_current, is_done.
 *
 * <p>job_task has no completion time, so finished_at uses its last change, then the job card's.
 */
final class MechanicWorkSql {

    static final String WORK =
            """
            SELECT t.mechanic_id, 'JOB_TASK' AS kind, t.job_card_id AS reference, t.task_no,
                   v.make || ' ' || v.model || ' · ' || v.license_plate AS vehicle,
                   t.description AS work,
                   s.first_name || ' ' || s.last_name AS assigned_by,
                   t.mechanic_assigned_at AS assigned_at,
                   t.est_hours, t.actual_hours,
                   COALESCE(t.updated_at, j.completed_at, t.created_at) AS finished_at,
                   (t.status <> 'COMPLETED' AND j.status IN ('OPEN', 'IN_PROGRESS')) AS is_current,
                   (t.status = 'COMPLETED') AS is_done
            FROM job_task t
            JOIN job_card j ON j.job_card_id = t.job_card_id AND NOT j.is_deleted
            JOIN vehicle v ON v.vehicle_id = j.vehicle_id
            LEFT JOIN staff s ON s.user_id = t.mechanic_assigned_by
            WHERE t.mechanic_id IS NOT NULL AND NOT t.is_deleted AND j.status <> 'CANCELLED'
            UNION ALL
            SELECT j.lead_mechanic_id, 'JOB_LEAD', j.job_card_id, NULL,
                   v.make || ' ' || v.model || ' · ' || v.license_plate,
                   'Lead mechanic',
                   s.first_name || ' ' || s.last_name,
                   j.lead_assigned_at,
                   NULL, NULL, NULL, TRUE, FALSE
            FROM job_card j
            JOIN vehicle v ON v.vehicle_id = j.vehicle_id
            LEFT JOIN staff s ON s.user_id = j.lead_assigned_by
            WHERE j.lead_mechanic_id IS NOT NULL AND NOT j.is_deleted
              AND j.status IN ('OPEN', 'IN_PROGRESS')
              AND NOT EXISTS (SELECT 1 FROM job_task t
                              WHERE t.job_card_id = j.job_card_id AND NOT t.is_deleted
                                AND t.mechanic_id = j.lead_mechanic_id AND t.status <> 'COMPLETED')
            UNION ALL
            SELECT l.mechanic_id, 'LIVE_ASSIST', l.session_id, NULL,
                   v.make || ' ' || v.model || ' · ' || v.license_plate,
                   'Live assist',
                   s.first_name || ' ' || s.last_name,
                   l.mechanic_assigned_at,
                   NULL,
                   ROUND(CAST(EXTRACT(EPOCH FROM (l.ended_at - l.started_at)) / 3600 AS NUMERIC), 2),
                   COALESCE(l.ended_at, l.updated_at, l.created_at),
                   l.status NOT IN ('COMPLETED', 'CANCELLED'),
                   l.status = 'COMPLETED'
            FROM live_assist_session l
            LEFT JOIN vehicle v ON v.vehicle_id = l.vehicle_id
            LEFT JOIN staff s ON s.user_id = l.mechanic_assigned_by
            WHERE l.mechanic_id IS NOT NULL AND NOT l.is_deleted AND l.status <> 'CANCELLED'
            """;

    /** The first moment of this month in Sri Lanka. */
    static final String MONTH_START =
            "(date_trunc('month', now() AT TIME ZONE 'Asia/Colombo') AT TIME ZONE 'Asia/Colombo')";

    static final String LAST_MONTH_START =
            "((date_trunc('month', now() AT TIME ZONE 'Asia/Colombo') - INTERVAL '1 month')"
                    + " AT TIME ZONE 'Asia/Colombo')";

    static final String OVERVIEW =
            "SELECT m.mechanic_id, m.name, m.phone_no, m.specialization, m.qualification,"
                    + " m.mechanic_level, m.joining_date, m.status,"
                    + " CASE WHEN w.current_count > 0 THEN 'ON_JOB'"
                    + " WHEN m.status = 'ACTIVE' THEN 'AVAILABLE' ELSE m.status END AS availability,"
                    + " w.current_work, w.jobs_done, w.jobs_this_month, w.jobs_last_month,"
                    + " w.time_vs_estimate, w.live_assists,"
                    + " m.created_by, m.created_at, m.updated_by, m.updated_at"
                    + " FROM mechanic m CROSS JOIN LATERAL ("
                    + " SELECT count(*) FILTER (WHERE x.is_current) AS current_count,"
                    + " string_agg(x.reference || COALESCE(' · Task ' || x.task_no, ''), ', '"
                    + " ORDER BY x.assigned_at) FILTER (WHERE x.is_current) AS current_work,"
                    + " count(*) FILTER (WHERE x.is_done AND x.kind = 'JOB_TASK') AS jobs_done,"
                    + " count(*) FILTER (WHERE x.is_done AND x.kind = 'JOB_TASK'"
                    + " AND x.finished_at >= " + MONTH_START + ") AS jobs_this_month,"
                    + " count(*) FILTER (WHERE x.is_done AND x.kind = 'JOB_TASK'"
                    + " AND x.finished_at >= " + LAST_MONTH_START
                    + " AND x.finished_at < " + MONTH_START + ") AS jobs_last_month,"
                    + " CAST(ROUND(100 * (sum(x.actual_hours) FILTER (WHERE x.is_done AND x.est_hours > 0)"
                    + " / sum(x.est_hours) FILTER (WHERE x.is_done AND x.est_hours > 0) - 1)) AS INTEGER)"
                    + " AS time_vs_estimate,"
                    + " count(*) FILTER (WHERE x.is_done AND x.kind = 'LIVE_ASSIST') AS live_assists"
                    + " FROM (" + WORK + ") x WHERE x.mechanic_id = m.mechanic_id) w"
                    + " WHERE NOT m.is_deleted";

    private MechanicWorkSql() {}
}
