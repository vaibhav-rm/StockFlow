package com.warehouse.inventory.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record WarehouseRequest(
        @NotBlank(message = "Warehouse code is required")
        @Size(max = 40, message = "Warehouse code must be at most 40 characters")
        @Pattern(regexp = "^[A-Za-z0-9][A-Za-z0-9_-]*$", message = "Warehouse code may contain letters, digits, hyphen and underscore only")
        String warehouseCode,

        @NotBlank(message = "Warehouse name is required")
        @Size(max = 120, message = "Warehouse name must be at most 120 characters")
        String warehouseName,

        @Size(max = 255, message = "Address must be at most 255 characters")
        String address,

        @Size(max = 80, message = "City must be at most 80 characters")
        String city,

        @Size(max = 120, message = "Contact person must be at most 120 characters")
        String contactPerson,

        Boolean active
) {
}
