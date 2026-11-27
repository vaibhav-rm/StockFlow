package com.warehouse.inventory.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record StockIssueRequest(
        @NotBlank(message = "Issue number is required")
        @Size(max = 40, message = "Issue number must be at most 40 characters")
        String issueNumber,

        @NotNull(message = "Item is required")
        Long itemId,

        @NotNull(message = "Warehouse is required")
        Long warehouseId,

        @NotNull(message = "Issue date is required")
        @PastOrPresent(message = "Issue date cannot be in the future")
        LocalDate issueDate,

        @NotNull(message = "Quantity is required")
        @DecimalMin(value = "0.01", message = "Quantity must be greater than zero")
        @Digits(integer = 12, fraction = 2, message = "Quantity must have at most 2 decimal places")
        BigDecimal quantity,

        @NotBlank(message = "Issued to is required")
        @Size(max = 120, message = "Issued to must be at most 120 characters")
        String issuedTo,

        @NotBlank(message = "Purpose is required")
        @Size(max = 255, message = "Purpose must be at most 255 characters")
        String purpose
) {
}
