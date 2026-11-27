package com.warehouse.inventory.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ItemRequest(
        @NotBlank(message = "Item code is required")
        @Size(max = 40, message = "Item code must be at most 40 characters")
        @Pattern(regexp = "^[A-Za-z0-9][A-Za-z0-9_-]*$", message = "Item code may contain letters, digits, hyphen and underscore only")
        String itemCode,

        @NotBlank(message = "Item name is required")
        @Size(max = 120, message = "Item name must be at most 120 characters")
        String itemName,

        @NotBlank(message = "Category is required")
        @Size(max = 80, message = "Category must be at most 80 characters")
        String category,

        @NotBlank(message = "Unit is required")
        @Size(max = 20, message = "Unit must be at most 20 characters")
        String unit,

        @NotNull(message = "Reorder level is required")
        @DecimalMin(value = "0.0", message = "Reorder level cannot be negative")
        @Digits(integer = 12, fraction = 2, message = "Reorder level must have at most 2 decimal places")
        BigDecimal reorderLevel,

        Boolean active
) {
}
