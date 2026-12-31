package lk.autocare.inventory;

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

/**
 * Read-only movement with the item's name. Archived items are included on purpose: their history
 * must still be readable.
 */
@Entity
@Immutable
@Subselect(
        """
        SELECT m.movement_id, m.item_id, i.name AS item_name, i.part_number, m.movement_type,
               m.quantity, m.balance_after, m.movement_date, m.reference, m.notes,
               m.created_by, m.created_at
        FROM stock_movement m
        JOIN inventory_item i ON i.item_id = m.item_id
        WHERE NOT m.is_deleted
        """)
@Synchronize({"stock_movement", "inventory_item"})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class StockMovementRow {

    @Id
    @Column(name = "movement_id")
    private String movementId;

    @Column(name = "item_id")
    private String itemId;

    @Column(name = "item_name")
    private String itemName;

    @Column(name = "part_number")
    private String partNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "movement_type")
    private MovementType type;

    @Column(name = "quantity")
    private Integer quantity;

    @Column(name = "balance_after")
    private Integer balanceAfter;

    @Column(name = "movement_date")
    private LocalDate movementDate;

    @Column(name = "reference")
    private String reference;

    @Column(name = "notes")
    private String notes;

    @Column(name = "created_by")
    private String recordedBy;

    @Column(name = "created_at")
    private Instant recordedAt;
}
