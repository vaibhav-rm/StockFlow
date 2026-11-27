package com.warehouse.inventory.dto;

import java.math.BigDecimal;

public record StockBalanceResponse(
        Long itemId,
        String itemCode,
        String itemName,
        String category,
        String unit,
        Long warehouseId,
        String warehouseCode,
        String warehouseName,
        BigDecimal quantity,
        BigDecimal reorderLevel,
        boolean lowStock
) {
}
