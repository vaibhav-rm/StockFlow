package com.warehouse.inventory.dto;

import com.warehouse.inventory.entity.Item;

import java.math.BigDecimal;

public record ItemResponse(
        Long itemId,
        String itemCode,
        String itemName,
        String category,
        String unit,
        BigDecimal reorderLevel,
        boolean active
) {
    public static ItemResponse from(Item item) {
        return new ItemResponse(
                item.getItemId(),
                item.getItemCode(),
                item.getItemName(),
                item.getCategory(),
                item.getUnit(),
                item.getReorderLevel(),
                item.isActive()
        );
    }
}
