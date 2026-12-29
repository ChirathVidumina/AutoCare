package lk.autocare.common.settings;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalTime;
import lk.autocare.common.audit.AuditableEntity;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** The single centre_settings row (V004). Read by job cards, invoices and bookings. */
@Entity
@Table(name = "centre_settings")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CentreSettings extends AuditableEntity {

    public static final short ID = 1;

    @Id
    @Column(name = "setting_id")
    private Short settingId;

    // LOCAL_TIME: read the clock time as stored, without a time zone shift
    @JdbcTypeCode(SqlTypes.LOCAL_TIME)
    @Column(name = "opening_time", nullable = false)
    private LocalTime openingTime;

    @JdbcTypeCode(SqlTypes.LOCAL_TIME)
    @Column(name = "closing_time", nullable = false)
    private LocalTime closingTime;

    @Column(name = "slot_minutes", nullable = false)
    private Short slotMinutes;

    @Column(name = "bay_count", nullable = false)
    private Short bayCount;

    /** Percent: 18.00 means 18 %. */
    @Column(name = "tax_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal taxRate;

    @Column(name = "service_charge", nullable = false, precision = 12, scale = 2)
    private BigDecimal serviceCharge;
}
