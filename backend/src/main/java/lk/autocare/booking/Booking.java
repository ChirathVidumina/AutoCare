package lk.autocare.booking;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.LocalTime;
import lk.autocare.common.audit.AuditableEntity;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.type.SqlTypes;

/**
 * A booked bay and time (EER: BOOKING), table booking from V050. Only the columns needed to work
 * out availability are mapped so far; creating bookings (M4-02) adds the customer, vehicle and
 * notes.
 */
@Entity
@Table(name = "booking")
@SQLRestriction("is_deleted = false")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Booking extends AuditableEntity {

    @Id
    @Column(name = "booking_id", length = 10)
    private String bookingId;

    @Column(name = "booking_date", nullable = false)
    private LocalDate bookingDate;

    // LOCAL_TIME: read the clock time as stored, without a time zone shift
    @JdbcTypeCode(SqlTypes.LOCAL_TIME)
    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @JdbcTypeCode(SqlTypes.LOCAL_TIME)
    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Column(name = "bay_no", nullable = false)
    private Short bayNo;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 12)
    private BookingStatus status;
}
