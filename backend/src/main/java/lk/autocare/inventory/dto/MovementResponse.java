package lk.autocare.inventory.dto;

import java.time.Instant;
import java.time.LocalDate;
import lk.autocare.inventory.MovementType;
import lk.autocare.inventory.StockMovementRow;

/** One stock movement. {@code quantity} is signed: minus means stock went out. */
public record MovementResponse(
        String id,
        LocalDate date,
        String itemId,
        String itemName,
        MovementType type,
        int quantity,
        int balanceAfter,
        String reference,
        String notes,
        String recordedBy,
        Instant recordedAt) {

    public static MovementResponse from(StockMovementRow m) {
        return new MovementResponse(
                m.getMovementId(),
                m.getMovementDate(),
                m.getItemId(),
                m.getItemName(),
                m.getType(),
                m.getQuantity(),
                m.getBalanceAfter(),
                m.getReference(),
                m.getNotes(),
                m.getRecordedBy(),
                m.getRecordedAt());
    }
}
