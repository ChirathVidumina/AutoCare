package lk.autocare.inventory.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import lk.autocare.inventory.MovementType;

/**
 * Body of POST /api/inventory/movements.
 *
 * @param quantity RECEIPT and ISSUE: a positive number, the server subtracts an issue itself.
 *     ADJUSTMENT: plus or minus.
 * @param date the day it happened; today when empty
 * @param reference delivery note, job card number (ISSUE) or reason
 */
public record MovementRequest(
        @NotBlank(message = "Select an item") String itemId,
        @NotNull(message = "Movement type is required") MovementType type,
        @NotNull(message = "Quantity is required")
                @Min(value = -100_000, message = "Quantity is too small")
                @Max(value = 100_000, message = "Quantity is too large")
                Integer quantity,
        LocalDate date,
        @Size(max = 60, message = "Reference can have at most 60 characters") String reference,
        @Size(max = 500, message = "Notes can have at most 500 characters") String notes) {}
