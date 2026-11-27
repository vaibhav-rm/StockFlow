package com.warehouse.inventory.dto;

import com.warehouse.inventory.entity.StockTransfer;
import com.warehouse.inventory.entity.TransferStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

public record StockTransferResponse(
        Long transferId,
        String transferNumber,
        Long itemId,
        String itemCode,
        String itemName,
        String unit,
        Long fromWarehouseId,
        String fromWarehouseCode,
        String fromWarehouseName,
        Long toWarehouseId,
        String toWarehouseCode,
        String toWarehouseName,
        LocalDate transferDate,
        BigDecimal quantity,
        TransferStatus status
) {
    public static StockTransferResponse from(StockTransfer transfer) {
        return new StockTransferResponse(
                transfer.getTransferId(),
                transfer.getTransferNumber(),
                transfer.getItem().getItemId(),
                transfer.getItem().getItemCode(),
                transfer.getItem().getItemName(),
                transfer.getItem().getUnit(),
                transfer.getFromWarehouse().getWarehouseId(),
                transfer.getFromWarehouse().getWarehouseCode(),
                transfer.getFromWarehouse().getWarehouseName(),
                transfer.getToWarehouse().getWarehouseId(),
                transfer.getToWarehouse().getWarehouseCode(),
                transfer.getToWarehouse().getWarehouseName(),
                transfer.getTransferDate(),
                transfer.getQuantity(),
                transfer.getStatus()
        );
    }
}
