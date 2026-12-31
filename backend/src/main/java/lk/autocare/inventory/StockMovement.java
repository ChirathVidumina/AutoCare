package lk.autocare.inventory;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;
import lk.autocare.common.audit.AuditableEntity;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** One stock change (V500). Rows are only added, never edited: a mistake gets a new adjustment. */
@Entity
@Table(name = "stock_movement")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PACKAGE)
public class StockMovement extends AuditableEntity {

    @Id
    @Column(name = "movement_id", length = 10)
    private String movementId;

    @Column(name = "item_id", nullable = false, length = 10, updatable = false)
    private String itemId;

    @Enumerated(EnumType.STRING)
    @Column(name = "movement_type", nullable = false, length = 12, updatable = false)
    private MovementType type;

    /** Signed: plus adds stock, minus removes it. */
    @Column(name = "quantity", nullable = false, updatable = false)
    private Integer quantity;

    @Column(name = "balance_after", nullable = false, updatable = false)
    private Integer balanceAfter;

    @Column(name = "movement_date", nullable = false, updatable = false)
    private LocalDate movementDate;

    @Column(name = "reference", length = 60, updatable = false)
    private String reference;

    @Column(name = "notes", length = 500, updatable = false)
    private String notes;
}
