package com.warehouse.inventory.service;

import com.warehouse.inventory.repository.StockIssueRepository;
import com.warehouse.inventory.repository.StockReceiptRepository;
import com.warehouse.inventory.repository.StockTransferRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

/**
 * Derives stock-on-hand from the movement ledger so balances are always auditable
 * and can never be edited directly by clients.
 */
@Service
public class StockBalanceService {

    private final StockReceiptRepository receiptRepository;
    private final StockIssueRepository issueRepository;
    private final StockTransferRepository transferRepository;

    public StockBalanceService(StockReceiptRepository receiptRepository,
                               StockIssueRepository issueRepository,
                               StockTransferRepository transferRepository) {
        this.receiptRepository = receiptRepository;
        this.issueRepository = issueRepository;
        this.transferRepository = transferRepository;
    }

    @Transactional(readOnly = true)
    public BigDecimal currentBalance(Long itemId, Long warehouseId) {
        return compute(itemId, warehouseId, null, null, null);
    }

    @Transactional(readOnly = true)
    public BigDecimal balanceExcludingReceipt(Long itemId, Long warehouseId, Long receiptId) {
        return compute(itemId, warehouseId, receiptId, null, null);
    }

    @Transactional(readOnly = true)
    public BigDecimal balanceExcludingIssue(Long itemId, Long warehouseId, Long issueId) {
        return compute(itemId, warehouseId, null, issueId, null);
    }

    @Transactional(readOnly = true)
    public BigDecimal balanceExcludingTransfer(Long itemId, Long warehouseId, Long transferId) {
        return compute(itemId, warehouseId, null, null, transferId);
    }

    private BigDecimal compute(Long itemId, Long warehouseId, Long excludeReceiptId, Long excludeIssueId, Long excludeTransferId) {
        BigDecimal receipts = excludeReceiptId == null
                ? receiptRepository.sumQuantity(itemId, warehouseId)
                : receiptRepository.sumQuantityExcluding(itemId, warehouseId, excludeReceiptId);
        BigDecimal issues = excludeIssueId == null
                ? issueRepository.sumQuantity(itemId, warehouseId)
                : issueRepository.sumQuantityExcluding(itemId, warehouseId, excludeIssueId);
        BigDecimal transfersIn = excludeTransferId == null
                ? transferRepository.sumCompletedIn(itemId, warehouseId)
                : transferRepository.sumCompletedInExcluding(itemId, warehouseId, excludeTransferId);
        BigDecimal transfersOut = excludeTransferId == null
                ? transferRepository.sumCompletedOut(itemId, warehouseId)
                : transferRepository.sumCompletedOutExcluding(itemId, warehouseId, excludeTransferId);
        return safe(receipts).subtract(safe(issues)).add(safe(transfersIn)).subtract(safe(transfersOut));
    }

    private BigDecimal safe(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}
