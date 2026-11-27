package com.warehouse.inventory.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MovementResponse(
        String type,
        Long id,
        String referenceNumber,
        LocalDate date,
        String itemCode,
        String itemName,
        String unit,
        BigDecimal quantity,
        String warehouse,
        String warehouseCode,
        String destinationWarehouse,
        String destinationWarehouseCode,
        String status
) {
}
