package com.warehouse.inventory.dto;

import com.warehouse.inventory.entity.StockIssue;

import java.math.BigDecimal;
import java.time.LocalDate;

public record StockIssueResponse(
        Long issueId,
        String issueNumber,
        Long itemId,
        String itemCode,
        String itemName,
        String unit,
        Long warehouseId,
        String warehouseCode,
        String warehouseName,
        LocalDate issueDate,
        BigDecimal quantity,
        String issuedTo,
        String purpose
) {
    public static StockIssueResponse from(StockIssue issue) {
        return new StockIssueResponse(
                issue.getIssueId(),
                issue.getIssueNumber(),
                issue.getItem().getItemId(),
                issue.getItem().getItemCode(),
                issue.getItem().getItemName(),
                issue.getItem().getUnit(),
                issue.getWarehouse().getWarehouseId(),
                issue.getWarehouse().getWarehouseCode(),
                issue.getWarehouse().getWarehouseName(),
                issue.getIssueDate(),
                issue.getQuantity(),
                issue.getIssuedTo(),
                issue.getPurpose()
        );
    }
}
