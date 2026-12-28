package lk.autocare.inventory.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/**
 * Body of POST and PUT /api/inventory/items. On PUT, a quantity that differs from the current
 * stock is recorded as an adjustment; leave it out (null) to keep the stock as it is.
 * A missing {@code allowBackorder} means false.
 */
public record ItemRequest(
        @NotBlank(message = "Item name is required")
                @Size(max = 100, message = "Item name can have at most 100 characters")
                String name,
        @NotBlank(message = "Part number is required")
                @Size(max = 40, message = "Part number can have at most 40 characters")
                String partNumber,
        @NotBlank(message = "Category is required") String categoryId,
        @Size(max = 2000, message = "Description can have at most 2000 characters")
                String description,
        @NotNull(message = "Price is required")
                @DecimalMin(value = "0.00", message = "Price can't be negative")
                @Digits(integer = 10, fraction = 2, message = "Enter a price with at most 2 decimals")
                BigDecimal unitPrice,
        @Min(value = -1_000_000, message = "Quantity is too small")
                @Max(value = 1_000_000, message = "Quantity is too large")
                Integer quantity,
        @NotNull(message = "Low stock level is required")
                @Min(value = 0, message = "Low stock level can't be negative")
                @Max(value = 1_000_000, message = "Low stock level is too large")
                Integer lowStockLevel,
        Boolean allowBackorder,
        @Size(max = 500, message = "Image address can have at most 500 characters")
                @Pattern(
                        regexp = "^(https?://|/).*",
                        message = "Image address must start with http://, https:// or /")
                String imageUrl,
        @Size(max = 60, message = "QR code can have at most 60 characters") String qrCode) {}
