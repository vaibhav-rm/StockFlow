package com.warehouse.inventory.dto;

import com.warehouse.inventory.entity.Warehouse;

public record WarehouseResponse(
        Long warehouseId,
        String warehouseCode,
        String warehouseName,
        String address,
        String city,
        String contactPerson,
        boolean active
) {
    public static WarehouseResponse from(Warehouse warehouse) {
        return new WarehouseResponse(
                warehouse.getWarehouseId(),
                warehouse.getWarehouseCode(),
                warehouse.getWarehouseName(),
                warehouse.getAddress(),
                warehouse.getCity(),
                warehouse.getContactPerson(),
                warehouse.isActive()
        );
    }
}
