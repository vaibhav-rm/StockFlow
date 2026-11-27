package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.ItemRequest;
import com.warehouse.inventory.dto.ItemResponse;
import com.warehouse.inventory.entity.Item;
import com.warehouse.inventory.exception.ConflictException;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.repository.ItemRepository;
import com.warehouse.inventory.repository.StockIssueRepository;
import com.warehouse.inventory.repository.StockReceiptRepository;
import com.warehouse.inventory.repository.StockTransferRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ItemService {

    private final ItemRepository itemRepository;
    private final StockReceiptRepository receiptRepository;
    private final StockIssueRepository issueRepository;
    private final StockTransferRepository transferRepository;

    public ItemService(ItemRepository itemRepository,
                       StockReceiptRepository receiptRepository,
                       StockIssueRepository issueRepository,
                       StockTransferRepository transferRepository) {
        this.itemRepository = itemRepository;
        this.receiptRepository = receiptRepository;
        this.issueRepository = issueRepository;
        this.transferRepository = transferRepository;
    }

    @Transactional(readOnly = true)
    public List<ItemResponse> list(String search) {
        List<Item> items = (search == null || search.isBlank())
                ? itemRepository.findAllByOrderByItemNameAsc()
                : itemRepository.search(search.trim());
        return items.stream().map(ItemResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ItemResponse get(Long id) {
        return ItemResponse.from(find(id));
    }

    @Transactional
    public ItemResponse create(ItemRequest request) {
        if (itemRepository.existsByItemCodeIgnoreCase(request.itemCode())) {
            throw new ConflictException("Item code '" + request.itemCode() + "' already exists.");
        }
        Item item = new Item();
        apply(item, request);
        return ItemResponse.from(itemRepository.save(item));
    }

    @Transactional
    public ItemResponse update(Long id, ItemRequest request) {
        Item item = find(id);
        if (itemRepository.existsByItemCodeIgnoreCaseAndItemIdNot(request.itemCode(), id)) {
            throw new ConflictException("Item code '" + request.itemCode() + "' already exists.");
        }
        apply(item, request);
        return ItemResponse.from(itemRepository.save(item));
    }

    @Transactional
    public void delete(Long id) {
        Item item = find(id);
        boolean referenced = receiptRepository.existsByItemItemId(id)
                || issueRepository.existsByItemItemId(id)
                || transferRepository.existsByItemItemId(id);
        if (referenced) {
            throw new ConflictException("Item has stock movement history and cannot be deleted. Deactivate it instead.");
        }
        itemRepository.delete(item);
    }

    private Item find(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Item with id " + id + " was not found."));
    }

    private void apply(Item item, ItemRequest request) {
        item.setItemCode(request.itemCode().trim());
        item.setItemName(request.itemName().trim());
        item.setCategory(request.category().trim());
        item.setUnit(request.unit().trim());
        item.setReorderLevel(request.reorderLevel());
        if (request.active() != null) {
            item.setActive(request.active());
        }
    }
}
