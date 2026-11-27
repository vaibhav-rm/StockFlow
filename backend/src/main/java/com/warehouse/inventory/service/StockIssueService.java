package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.StockIssueRequest;
import com.warehouse.inventory.dto.StockIssueResponse;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.entity.StockIssue;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.BusinessRuleException;
import com.warehouse.inventory.exception.ConflictException;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.repository.StockIssueRepository;
import com.warehouse.inventory.repository.WarehouseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class StockIssueService {

    private final StockIssueRepository issueRepository;
    private final ItemRepository itemRepository;
    private final WarehouseRepository warehouseRepository;
    private final StockBalanceService balanceService;

    public StockIssueService(StockIssueRepository issueRepository,
                             ItemRepository itemRepository,
                             WarehouseRepository warehouseRepository,
                             StockBalanceService balanceService) {
        this.issueRepository = issueRepository;
        this.itemRepository = itemRepository;
        this.warehouseRepository = warehouseRepository;
        this.balanceService = balanceService;
    }

    @Transactional(readOnly = true)
    public List<StockIssueResponse> list(String search) {
        List<StockIssue> issues = (search == null || search.isBlank())
                ? issueRepository.findAllDetailed()
                : issueRepository.search(search.trim());
        return issues.stream().map(StockIssueResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public StockIssueResponse get(Long id) {
        return StockIssueResponse.from(find(id));
    }

    @Transactional
    public StockIssueResponse create(StockIssueRequest request) {
        if (issueRepository.existsByIssueNumberIgnoreCase(request.issueNumber())) {
            throw new ConflictException("Issue number '" + request.issueNumber() + "' already exists.");
        }
        BigDecimal available = balanceService.currentBalance(request.itemId(), request.warehouseId());
        ensureAvailable(request.quantity(), available);

        StockIssue issue = new StockIssue();
        apply(issue, request);
        return StockIssueResponse.from(issueRepository.save(issue));
    }

    @Transactional
    public StockIssueResponse update(Long id, StockIssueRequest request) {
        StockIssue issue = find(id);
        if (issueRepository.existsByIssueNumberIgnoreCaseAndIssueIdNot(request.issueNumber(), id)) {
            throw new ConflictException("Issue number '" + request.issueNumber() + "' already exists.");
        }
        BigDecimal available = balanceService.balanceExcludingIssue(request.itemId(), request.warehouseId(), id);
        ensureAvailable(request.quantity(), available);

        apply(issue, request);
        return StockIssueResponse.from(issueRepository.save(issue));
    }

    @Transactional
    public void delete(Long id) {
        StockIssue issue = find(id);
        issueRepository.delete(issue);
    }

    private void ensureAvailable(BigDecimal requested, BigDecimal available) {
        if (requested.compareTo(available) > 0) {
            throw new BusinessRuleException("Insufficient stock. Available: " + available.stripTrailingZeros().toPlainString()
                    + ", requested: " + requested.stripTrailingZeros().toPlainString() + ".");
        }
    }

    private StockIssue find(Long id) {
        return issueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Stock issue with id " + id + " was not found."));
    }

    private void apply(StockIssue issue, StockIssueRequest request) {
        issue.setIssueNumber(request.issueNumber().trim());
        issue.setItem(findItem(request.itemId()));
        issue.setWarehouse(findWarehouse(request.warehouseId()));
        issue.setIssueDate(request.issueDate());
        issue.setQuantity(request.quantity());
        issue.setIssuedTo(request.issuedTo().trim());
        issue.setPurpose(request.purpose().trim());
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
