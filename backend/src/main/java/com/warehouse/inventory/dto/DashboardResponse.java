package com.warehouse.inventory.dto;

import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
        long totalItems,
        long totalWarehouses,
        long lowStockCount,
        long pendingTransfers,
        long completedTransfers,
        BigDecimal totalReceiptQuantity,
        BigDecimal totalIssueQuantity,
        List<LowStockResponse> lowStockItems,
        List<MovementResponse> recentMovements,
        List<WarehouseStockSummary> warehouseStock
) {
}
