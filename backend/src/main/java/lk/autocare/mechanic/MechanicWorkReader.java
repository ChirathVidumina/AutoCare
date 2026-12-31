package lk.autocare.mechanic;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.List;
import lk.autocare.common.paging.PageResponse;
import lk.autocare.mechanic.dto.MechanicWork;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Reads a mechanic's work from the job card and live assist tables (M2 and M1 own those). */
@Component
@RequiredArgsConstructor
class MechanicWorkReader {

    private static final String FROM_WORK =
            " FROM (" + MechanicWorkSql.WORK + ") w WHERE w.mechanic_id = :id ";

    private final JdbcClient jdbc;

    List<MechanicWork> current(String mechanicId) {
        return jdbc.sql("SELECT *" + FROM_WORK + "AND w.is_current ORDER BY w.assigned_at, w.reference")
                .param("id", mechanicId)
                .query(MechanicWorkReader::toWork)
                .list();
    }

    /** Finished work, newest first. */
    PageResponse<MechanicWork> history(String mechanicId, Pageable page) {
        long total =
                jdbc.sql("SELECT count(*)" + FROM_WORK + "AND w.is_done")
                        .param("id", mechanicId)
                        .query(Long.class)
                        .single();
        List<MechanicWork> items =
                jdbc.sql(
                                "SELECT *" + FROM_WORK + "AND w.is_done"
                                        + " ORDER BY w.finished_at DESC, w.reference DESC, w.task_no"
                                        + " LIMIT :limit OFFSET :offset")
                        .param("id", mechanicId)
                        .param("limit", page.getPageSize())
                        .param("offset", page.getOffset())
                        .query(MechanicWorkReader::toWork)
                        .list();
        return PageResponse.of(new PageImpl<>(items, page, total));
    }

    private static MechanicWork toWork(ResultSet rs, int row) throws SQLException {
        boolean done = rs.getBoolean("is_done");
        return new MechanicWork(
                rs.getString("kind"),
                rs.getString("reference"),
                rs.getObject("task_no", Integer.class),
                rs.getString("vehicle"),
                rs.getString("work"),
                rs.getString("assigned_by"),
                instant(rs, "assigned_at"),
                rs.getBigDecimal("est_hours"),
                rs.getBigDecimal("actual_hours"),
                done ? instant(rs, "finished_at") : null);
    }

    private static Instant instant(ResultSet rs, String column) throws SQLException {
        OffsetDateTime time = rs.getObject(column, OffsetDateTime.class);
        return time == null ? null : time.toInstant();
    }
}
