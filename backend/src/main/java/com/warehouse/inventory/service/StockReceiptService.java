package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.StockReceiptRequest;
import com.warehouse.inventory.dto.StockReceiptResponse;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockReceipt;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.BusinessRuleException;
import com.warehouse.inventory.exception.ConflictException;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.repository.StockReceiptRepository;
import com.warehouse.inventory.repository.WarehouseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class StockReceiptService {

    private final StockReceiptRepository receiptRepository;
    private final ItemRepository itemRepository;
    private final WarehouseRepository warehouseRepository;
    private final StockBalanceService balanceService;

    public StockReceiptService(StockReceiptRepository receiptRepository,
                               ItemRepository itemRepository,
                               WarehouseRepository warehouseRepository,
                               StockBalanceService balanceService) {
        this.receiptRepository = receiptRepository;
        this.itemRepository = itemRepository;
        this.warehouseRepository = warehouseRepository;
        this.balanceService = balanceService;
    }

    @Transactional(readOnly = true)
    public List<StockReceiptResponse> list(String search) {
        List<StockReceipt> receipts = (search == null || search.isBlank())
                ? receiptRepository.findAllDetailed()
                : receiptRepository.search(search.trim());
        return receipts.stream().map(StockReceiptResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public StockReceiptResponse get(Long id) {
        return StockReceiptResponse.from(find(id));
    }

    @Transactional
    public StockReceiptResponse create(StockReceiptRequest request) {
        if (receiptRepository.existsByReceiptNumberIgnoreCase(request.receiptNumber())) {
            throw new ConflictException("Receipt number '" + request.receiptNumber() + "' already exists.");
        }
        StockReceipt receipt = new StockReceipt();
        apply(receipt, request);
        return StockReceiptResponse.from(receiptRepository.save(receipt));
    }

    @Transactional
    public StockReceiptResponse update(Long id, StockReceiptRequest request) {
        StockReceipt receipt = find(id);
        if (receiptRepository.existsByReceiptNumberIgnoreCaseAndReceiptIdNot(request.receiptNumber(), id)) {
            throw new ConflictException("Receipt number '" + request.receiptNumber() + "' already exists.");
        }
        Long oldItemId = receipt.getItem().getItemId();
        Long oldWarehouseId = receipt.getWarehouse().getWarehouseId();
        boolean pairChanged = !oldItemId.equals(request.itemId()) || !oldWarehouseId.equals(request.warehouseId());

        if (pairChanged) {
            BigDecimal oldPairAfterRemoval = balanceService.balanceExcludingReceipt(oldItemId, oldWarehouseId, id);
            if (oldPairAfterRemoval.signum() < 0) {
                throw new BusinessRuleException("This receipt cannot be moved because the original warehouse stock would become negative.");
            }
        }

        BigDecimal resultingBalance = balanceService
                .balanceExcludingReceipt(request.itemId(), request.warehouseId(), id)
                .add(request.quantity());
        if (resultingBalance.signum() < 0) {
            throw new BusinessRuleException("This change would make stock negative. Reduce the quantity or adjust issues first.");
        }

        apply(receipt, request);
        return StockReceiptResponse.from(receiptRepository.save(receipt));
    }

    @Transactional
    public void delete(Long id) {
        StockReceipt receipt = find(id);
        BigDecimal balanceAfterDelete = balanceService
                .balanceExcludingReceipt(receipt.getItem().getItemId(), receipt.getWarehouse().getWarehouseId(), id);
        if (balanceAfterDelete.signum() < 0) {
            throw new BusinessRuleException("Receipt cannot be deleted because it would make stock negative. Adjust related issues first.");
        }
        receiptRepository.delete(receipt);
    }

    private StockReceipt find(Long id) {
        return receiptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Stock receipt with id " + id + " was not found."));
    }

    private void apply(StockReceipt receipt, StockReceiptRequest request) {
        receipt.setReceiptNumber(request.receiptNumber().trim());
        receipt.setItem(findItem(request.itemId()));
        receipt.setWarehouse(findWarehouse(request.warehouseId()));
        receipt.setReceiptDate(request.receiptDate());
        receipt.setQuantity(request.quantity());
        receipt.setReferenceNumber(trimToNull(request.referenceNumber()));
        receipt.setRemarks(trimToNull(request.remarks()));
    }

    private Item findItem(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item with id " + id + " was not found."));
    }

    private Warehouse findWarehouse(Long id) {
        return warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse with id " + id + " was not found."));
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
