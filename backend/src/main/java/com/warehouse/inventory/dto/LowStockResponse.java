package com.warehouse.inventory.dto;

import java.math.BigDecimal;

public record LowStockResponse(
        Long itemId,
        String itemCode,
        String itemName,
        String unit,
        BigDecimal reorderLevel,
        BigDecimal availableQuantity,
        BigDecimal deficit
) {
}
