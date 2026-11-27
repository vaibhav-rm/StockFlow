package com.warehouse.inventory.dto;

import com.warehouse.inventory.entity.TransferStatus;
import jakarta.validation.constraints.NotNull;

public record TransferStatusRequest(
        @NotNull(message = "Status is required")
        TransferStatus status
) {
}
