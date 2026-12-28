package lk.autocare.user.dto;

import jakarta.validation.constraints.NotNull;
import lk.autocare.user.AccountStatus;

/** Body of PATCH /api/users/{id}/status: {"status": "LOCKED"}. */
public record UpdateStatusRequest(@NotNull(message = "Status is required") AccountStatus status) {}
