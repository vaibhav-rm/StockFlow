package com.warehouse.inventory.dto;

import com.warehouse.inventory.entity.StockReceipt;

import java.math.BigDecimal;
import java.time.LocalDate;

public record StockReceiptResponse(
        Long receiptId,
        String receiptNumber,
        Long itemId,
        String itemCode,
        String itemName,
        String unit,
        Long warehouseId,
        String warehouseCode,
        String warehouseName,
        LocalDate receiptDate,
        BigDecimal quantity,
        String referenceNumber,
        String remarks
) {
    public static StockReceiptResponse from(StockReceipt receipt) {
        return new StockReceiptResponse(
                receipt.getReceiptId(),
                receipt.getReceiptNumber(),
                receipt.getItem().getItemId(),
                receipt.getItem().getItemCode(),
                receipt.getItem().getItemName(),
                receipt.getItem().getUnit(),
                receipt.getWarehouse().getWarehouseId(),
                receipt.getWarehouse().getWarehouseCode(),
                receipt.getWarehouse().getWarehouseName(),
                receipt.getReceiptDate(),
                receipt.getQuantity(),
                receipt.getReferenceNumber(),
                receipt.getRemarks()
        );
    }
}
