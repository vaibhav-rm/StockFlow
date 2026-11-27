package com.warehouse.inventory.dto;

import com.warehouse.inventory.entity.TransferStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record StockTransferRequest(
        @NotBlank(message = "Transfer number is required")
        @Size(max = 40, message = "Transfer number must be at most 40 characters")
        String transferNumber,

        @NotNull(message = "Item is required")
        Long itemId,

        @NotNull(message = "Source warehouse is required")
        Long fromWarehouseId,

        @NotNull(message = "Destination warehouse is required")
        Long toWarehouseId,

        @NotNull(message = "Transfer date is required")
        @PastOrPresent(message = "Transfer date cannot be in the future")
        LocalDate transferDate,

        @NotNull(message = "Quantity is required")
        @DecimalMin(value = "0.01", message = "Quantity must be greater than zero")
        @Digits(integer = 12, fraction = 2, message = "Quantity must have at most 2 decimal places")
        BigDecimal quantity,

        TransferStatus status
) {
}
