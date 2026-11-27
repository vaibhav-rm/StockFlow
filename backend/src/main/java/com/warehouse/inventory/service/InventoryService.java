package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.DashboardResponse;
import com.warehouse.inventory.dto.LowStockResponse;
import com.warehouse.inventory.dto.MovementResponse;
import com.warehouse.inventory.dto.StockBalanceResponse;
import com.warehouse.inventory.dto.WarehouseStockSummary;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockIssue;
import com.warehouse.inventory.entity.StockReceipt;
import com.warehouse.inventory.entity.StockTransfer;
import com.warehouse.inventory.entity.TransferStatus;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.repository.StockIssueRepository;
import com.warehouse.inventory.repository.StockReceiptRepository;
import com.warehouse.inventory.repository.StockTransferRepository;
import com.warehouse.inventory.repository.WarehouseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class InventoryService {

    private final ItemRepository itemRepository;
    private final WarehouseRepository warehouseRepository;
    private final StockReceiptRepository receiptRepository;
    private final StockIssueRepository issueRepository;
    private final StockTransferRepository transferRepository;
    private final StockBalanceService balanceService;

    public InventoryService(ItemRepository itemRepository,
                            WarehouseRepository warehouseRepository,
                            StockReceiptRepository receiptRepository,
                            StockIssueRepository issueRepository,
                            StockTransferRepository transferRepository,
                            StockBalanceService balanceService) {
        this.itemRepository = itemRepository;
        this.warehouseRepository = warehouseRepository;
        this.receiptRepository = receiptRepository;
        this.issueRepository = issueRepository;
        this.transferRepository = transferRepository;
        this.balanceService = balanceService;
    }

    @Transactional(readOnly = true)
    public List<StockBalanceResponse> getBalances(Long warehouseId) {
        List<Item> items = itemRepository.findAllByOrderByItemNameAsc().stream()
                .filter(Item::isActive)
                .toList();
        List<Warehouse> warehouses = warehouseRepository.findAllByOrderByWarehouseNameAsc().stream()
                .filter(Warehouse::isActive)
                .filter(w -> warehouseId == null || w.getWarehouseId().equals(warehouseId))
                .toList();

        List<StockBalanceResponse> balances = new ArrayList<>();
        for (Item item : items) {
            Map<Long, BigDecimal> quantities = new LinkedHashMap<>();
            BigDecimal total = BigDecimal.ZERO;
            for (Warehouse warehouse : warehouses) {
                BigDecimal quantity = balanceService.currentBalance(item.getItemId(), warehouse.getWarehouseId());
                quantities.put(warehouse.getWarehouseId(), quantity);
                total = total.add(quantity);
            }
            for (Warehouse warehouse : warehouses) {
                BigDecimal quantity = quantities.get(warehouse.getWarehouseId());
                boolean lowStock = item.getReorderLevel().signum() > 0
                        && quantity.compareTo(item.getReorderLevel()) <= 0
                        && (quantity.signum() > 0 || total.signum() == 0);
                balances.add(new StockBalanceResponse(
                        item.getItemId(),
                        item.getItemCode(),
                        item.getItemName(),
                        item.getCategory(),
                        item.getUnit(),
                        warehouse.getWarehouseId(),
                        warehouse.getWarehouseCode(),
                        warehouse.getWarehouseName(),
                        quantity,
                        item.getReorderLevel(),
                        lowStock
                ));
            }
        }
        return balances;
    }

    @Transactional(readOnly = true)
    public List<LowStockResponse> getLowStockItems() {
        List<Item> items = itemRepository.findAllByOrderByItemNameAsc().stream()
                .filter(Item::isActive)
                .toList();
        List<Warehouse> warehouses = warehouseRepository.findAllByOrderByWarehouseNameAsc().stream()
                .filter(Warehouse::isActive)
                .toList();

        List<LowStockResponse> lowStock = new ArrayList<>();
        for (Item item : items) {
            if (item.getReorderLevel().signum() <= 0) {
                continue;
            }
            BigDecimal total = BigDecimal.ZERO;
            for (Warehouse warehouse : warehouses) {
                total = total.add(balanceService.currentBalance(item.getItemId(), warehouse.getWarehouseId()));
            }
            if (total.compareTo(item.getReorderLevel()) <= 0) {
                lowStock.add(new LowStockResponse(
                        item.getItemId(),
                        item.getItemCode(),
                        item.getItemName(),
                        item.getUnit(),
                        item.getReorderLevel(),
                        total,
                        item.getReorderLevel().subtract(total)
                ));
            }
        }
        lowStock.sort(Comparator.comparing(LowStockResponse::deficit).reversed());
        return lowStock;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {
        List<LowStockResponse> lowStockItems = getLowStockItems();

        List<StockReceipt> receipts = receiptRepository.findAllDetailed();
        List<StockIssue> issues = issueRepository.findAllDetailed();
        List<StockTransfer> transfers = transferRepository.findAllDetailed();

        List<MovementResponse> movements = new ArrayList<>();
        receipts.stream().limit(6).forEach(r -> movements.add(new MovementResponse(
                "RECEIPT",
                r.getReceiptId(),
                r.getReceiptNumber(),
                r.getReceiptDate(),
                r.getItem().getItemCode(),
                r.getItem().getItemName(),
                r.getItem().getUnit(),
                r.getQuantity(),
                r.getWarehouse().getWarehouseName(),
                r.getWarehouse().getWarehouseCode(),
                null,
                null,
                "RECEIVED"
        )));
        issues.stream().limit(6).forEach(i -> movements.add(new MovementResponse(
                "ISSUE",
                i.getIssueId(),
                i.getIssueNumber(),
                i.getIssueDate(),
                i.getItem().getItemCode(),
                i.getItem().getItemName(),
                i.getItem().getUnit(),
                i.getQuantity(),
                i.getWarehouse().getWarehouseName(),
                i.getWarehouse().getWarehouseCode(),
                null,
                null,
                "ISSUED"
        )));
        transfers.stream().limit(6).forEach(t -> movements.add(new MovementResponse(
                "TRANSFER",
                t.getTransferId(),
                t.getTransferNumber(),
                t.getTransferDate(),
                t.getItem().getItemCode(),
                t.getItem().getItemName(),
                t.getItem().getUnit(),
                t.getQuantity(),
                t.getFromWarehouse().getWarehouseName(),
                t.getFromWarehouse().getWarehouseCode(),
                t.getToWarehouse().getWarehouseName(),
                t.getToWarehouse().getWarehouseCode(),
                t.getStatus().name()
        )));

        movements.sort(Comparator
                .comparing(MovementResponse::date, Comparator.nullsLast(Comparator.naturalOrder()))
                .thenComparing(MovementResponse::id, Comparator.nullsLast(Comparator.naturalOrder()))
                .reversed());

        List<MovementResponse> recentMovements = movements.stream().limit(6).toList();

        List<WarehouseStockSummary> warehouseStock = new ArrayList<>();
        List<Item> activeItems = itemRepository.findAllByOrderByItemNameAsc().stream()
                .filter(Item::isActive)
                .toList();
        for (Warehouse warehouse : warehouseRepository.findAllByOrderByWarehouseNameAsc()) {
            if (!warehouse.isActive()) {
                continue;
            }
            BigDecimal total = BigDecimal.ZERO;
            long itemCount = 0;
            for (Item item : activeItems) {
                BigDecimal quantity = balanceService.currentBalance(item.getItemId(), warehouse.getWarehouseId());
                if (quantity.signum() > 0) {
                    total = total.add(quantity);
                    itemCount++;
                }
            }
            warehouseStock.add(new WarehouseStockSummary(
                    warehouse.getWarehouseId(),
                    warehouse.getWarehouseCode(),
                    warehouse.getWarehouseName(),
                    total,
                    itemCount
            ));
        }

        return new DashboardResponse(
                itemRepository.countByActiveTrue(),
                warehouseRepository.countByActiveTrue(),
                lowStockItems.size(),
                transferRepository.countByStatus(TransferStatus.PENDING),
                transferRepository.countByStatus(TransferStatus.COMPLETED),
                receiptRepository.totalQuantity(),
                issueRepository.totalQuantity(),
                lowStockItems,
                recentMovements,
                warehouseStock
        );
    }
}
