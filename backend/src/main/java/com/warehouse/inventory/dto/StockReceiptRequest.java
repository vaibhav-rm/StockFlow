package com.warehouse.inventory.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record StockReceiptRequest(
        @NotBlank(message = "Receipt number is required")
        @Size(max = 40, message = "Receipt number must be at most 40 characters")
        String receiptNumber,

        @NotNull(message = "Item is required")
        Long itemId,

        @NotNull(message = "Warehouse is required")
        Long warehouseId,

        @NotNull(message = "Receipt date is required")
        @PastOrPresent(message = "Receipt date cannot be in the future")
        LocalDate receiptDate,

        @NotNull(message = "Quantity is required")
        @DecimalMin(value = "0.01", message = "Quantity must be greater than zero")
        @Digits(integer = 12, fraction = 2, message = "Quantity must have at most 2 decimal places")
        BigDecimal quantity,

        @Size(max = 80, message = "Reference number must be at most 80 characters")
        String referenceNumber,

        @Size(max = 255, message = "Remarks must be at most 255 characters")
        String remarks
) {
}
