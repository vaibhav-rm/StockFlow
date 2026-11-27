package com.warehouse.inventory.dto;

import java.math.BigDecimal;

public record WarehouseStockSummary(
        Long warehouseId,
        String warehouseCode,
        String warehouseName,
        BigDecimal totalQuantity,
        long itemCount
) {
}
