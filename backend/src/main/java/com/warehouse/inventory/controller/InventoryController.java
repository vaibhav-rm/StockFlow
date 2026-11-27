package com.warehouse.inventory.controller;

import com.warehouse.inventory.dto.DashboardResponse;
import com.warehouse.inventory.dto.LowStockResponse;
import com.warehouse.inventory.dto.StockBalanceResponse;
import com.warehouse.inventory.service.InventoryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping("/inventory/balances")
    public List<StockBalanceResponse> balances(@RequestParam(required = false) Long warehouseId) {
        return inventoryService.getBalances(warehouseId);
    }

    @GetMapping("/inventory/low-stock")
    public List<LowStockResponse> lowStock() {
        return inventoryService.getLowStockItems();
    }

    @GetMapping("/dashboard/summary")
    public DashboardResponse dashboard() {
        return inventoryService.getDashboard();
    }
}
