package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.StockTransferRequest;
import com.warehouse.inventory.dto.StockTransferResponse;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockTransfer;
import com.warehouse.inventory.entity.TransferStatus;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.BusinessRuleException;
import com.warehouse.inventory.exception.ConflictException;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.repository.StockTransferRepository;
import com.warehouse.inventory.repository.WarehouseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class StockTransferService {

    private final StockTransferRepository transferRepository;
    private final ItemRepository itemRepository;
    private final WarehouseRepository warehouseRepository;
    private final StockBalanceService balanceService;

    public StockTransferService(StockTransferRepository transferRepository,
                                ItemRepository itemRepository,
                                WarehouseRepository warehouseRepository,
                                StockBalanceService balanceService) {
        this.transferRepository = transferRepository;
        this.itemRepository = itemRepository;
        this.warehouseRepository = warehouseRepository;
        this.balanceService = balanceService;
    }

    @Transactional(readOnly = true)
    public List<StockTransferResponse> list(String search) {
        List<StockTransfer> transfers = (search == null || search.isBlank())
                ? transferRepository.findAllDetailed()
                : transferRepository.search(search.trim());
        return transfers.stream().map(StockTransferResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public StockTransferResponse get(Long id) {
        return StockTransferResponse.from(find(id));
    }

    @Transactional
    public StockTransferResponse create(StockTransferRequest request) {
        ensureDifferentWarehouses(request.fromWarehouseId(), request.toWarehouseId());
        if (transferRepository.existsByTransferNumberIgnoreCase(request.transferNumber())) {
            throw new ConflictException("Transfer number '" + request.transferNumber() + "' already exists.");
        }
        TransferStatus status = request.status() == null ? TransferStatus.PENDING : request.status();
        if (status == TransferStatus.COMPLETED) {
            BigDecimal available = balanceService.currentBalance(request.itemId(), request.fromWarehouseId());
            ensureAvailable(request.quantity(), available);
        }
        StockTransfer transfer = new StockTransfer();
        apply(transfer, request, status);
        return StockTransferResponse.from(transferRepository.save(transfer));
    }

    @Transactional
    public StockTransferResponse update(Long id, StockTransferRequest request) {
        StockTransfer transfer = find(id);
        ensureDifferentWarehouses(request.fromWarehouseId(), request.toWarehouseId());
        if (transferRepository.existsByTransferNumberIgnoreCaseAndTransferIdNot(request.transferNumber(), id)) {
            throw new ConflictException("Transfer number '" + request.transferNumber() + "' already exists.");
        }

        TransferStatus oldStatus = transfer.getStatus();
        Long oldItemId = transfer.getItem().getItemId();
        Long oldToWarehouseId = transfer.getToWarehouse().getWarehouseId();
        TransferStatus newStatus = request.status() == null ? oldStatus : request.status();

        if (newStatus == TransferStatus.COMPLETED) {
            BigDecimal available = balanceService.balanceExcludingTransfer(request.itemId(), request.fromWarehouseId(), id);
            ensureAvailable(request.quantity(), available);
        }

        if (oldStatus == TransferStatus.COMPLETED) {
            boolean sameDestination = newStatus == TransferStatus.COMPLETED
                    && oldItemId.equals(request.itemId())
                    && oldToWarehouseId.equals(request.toWarehouseId());
            if (sameDestination) {
                BigDecimal destinationAfter = balanceService
                        .balanceExcludingTransfer(request.itemId(), request.toWarehouseId(), id)
                        .add(request.quantity());
                if (destinationAfter.signum() < 0) {
                    throw new BusinessRuleException("This change would make destination warehouse stock negative.");
                }
            } else {
                BigDecimal oldDestinationAfter = balanceService
                        .balanceExcludingTransfer(oldItemId, oldToWarehouseId, id);
                if (oldDestinationAfter.signum() < 0) {
                    throw new BusinessRuleException("Cannot reverse this transfer because destination stock would become negative. Adjust downstream issues first.");
                }
            }
        }

        apply(transfer, request, newStatus);
        return StockTransferResponse.from(transferRepository.save(transfer));
    }

    @Transactional
    public StockTransferResponse updateStatus(Long id, TransferStatus status) {
        if (status == null) {
            throw new BusinessRuleException("Transfer status is required.");
        }
        StockTransfer transfer = find(id);
        StockTransferRequest request = new StockTransferRequest(
                transfer.getTransferNumber(),
                transfer.getItem().getItemId(),
                transfer.getFromWarehouse().getWarehouseId(),
                transfer.getToWarehouse().getWarehouseId(),
                transfer.getTransferDate(),
                transfer.getQuantity(),
                status
        );
        return update(id, request);
    }

    @Transactional
    public void delete(Long id) {
        StockTransfer transfer = find(id);
        if (transfer.getStatus() == TransferStatus.COMPLETED) {
            BigDecimal oldDestinationAfter = balanceService
                    .balanceExcludingTransfer(transfer.getItem().getItemId(), transfer.getToWarehouse().getWarehouseId(), id);
            if (oldDestinationAfter.signum() < 0) {
                throw new BusinessRuleException("Transfer cannot be deleted because destination stock would become negative. Adjust downstream issues first.");
            }
        }
        transferRepository.delete(transfer);
    }

    private void ensureDifferentWarehouses(Long fromWarehouseId, Long toWarehouseId) {
        if (fromWarehouseId.equals(toWarehouseId)) {
            throw new BusinessRuleException("Source and destination warehouses must be different.");
        }
    }

    private void ensureAvailable(BigDecimal requested, BigDecimal available) {
        if (requested.compareTo(available) > 0) {
            throw new BusinessRuleException("Insufficient stock at source warehouse. Available: "
                    + available.stripTrailingZeros().toPlainString()
                    + ", requested: " + requested.stripTrailingZeros().toPlainString() + ".");
        }
    }

    private StockTransfer find(Long id) {
        return transferRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Stock transfer with id " + id + " was not found."));
    }

    private void apply(StockTransfer transfer, StockTransferRequest request, TransferStatus status) {
        transfer.setTransferNumber(request.transferNumber().trim());
        transfer.setItem(findItem(request.itemId()));
        transfer.setFromWarehouse(findWarehouse(request.fromWarehouseId()));
        transfer.setToWarehouse(findWarehouse(request.toWarehouseId()));
        transfer.setTransferDate(request.transferDate());
        transfer.setQuantity(request.quantity());
        transfer.setStatus(status);
    }

    private Item findItem(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item with id " + id + " was not found."));
    }

    private Warehouse findWarehouse(Long id) {
        return warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse with id " + id + " was not found."));
    }
}
