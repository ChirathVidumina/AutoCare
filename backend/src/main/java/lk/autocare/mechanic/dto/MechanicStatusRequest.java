package lk.autocare.mechanic.dto;

import jakarta.validation.constraints.NotNull;
import lk.autocare.mechanic.MechanicStatus;

/** Body of PATCH /api/inventory/mechanics/{id}/status: {"status": "INACTIVE"}. */
public record MechanicStatusRequest(
        @NotNull(message = "Status is required") MechanicStatus status) {}
