package com.warehouse.inventory.service;

import com.warehouse.inventory.dto.WarehouseRequest;
import com.warehouse.inventory.dto.WarehouseResponse;
import com.warehouse.inventory.entity.Warehouse;
import com.warehouse.inventory.exception.ConflictException;
import com.warehouse.inventory.exception.ResourceNotFoundException;
import com.warehouse.inventory.repository.StockIssueRepository;
import com.warehouse.inventory.repository.StockReceiptRepository;
import com.warehouse.inventory.repository.StockTransferRepository;
import com.warehouse.inventory.repository.WarehouseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WarehouseService {

    private final WarehouseRepository warehouseRepository;
    private final StockReceiptRepository receiptRepository;
    private final StockIssueRepository issueRepository;
    private final StockTransferRepository transferRepository;

    public WarehouseService(WarehouseRepository warehouseRepository,
                            StockReceiptRepository receiptRepository,
                            StockIssueRepository issueRepository,
                            StockTransferRepository transferRepository) {
        this.warehouseRepository = warehouseRepository;
        this.receiptRepository = receiptRepository;
        this.issueRepository = issueRepository;
        this.transferRepository = transferRepository;
    }

    @Transactional(readOnly = true)
    public List<WarehouseResponse> list(String search) {
        List<Warehouse> warehouses = (search == null || search.isBlank())
                ? warehouseRepository.findAllByOrderByWarehouseNameAsc()
                : warehouseRepository.search(search.trim());
        return warehouses.stream().map(WarehouseResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public WarehouseResponse get(Long id) {
        return WarehouseResponse.from(find(id));
    }

    @Transactional
    public WarehouseResponse create(WarehouseRequest request) {
        if (warehouseRepository.existsByWarehouseCodeIgnoreCase(request.warehouseCode())) {
            throw new ConflictException("Warehouse code '" + request.warehouseCode() + "' already exists.");
        }
        Warehouse warehouse = new Warehouse();
        apply(warehouse, request);
        return WarehouseResponse.from(warehouseRepository.save(warehouse));
    }

    @Transactional
    public WarehouseResponse update(Long id, WarehouseRequest request) {
        Warehouse warehouse = find(id);
        if (warehouseRepository.existsByWarehouseCodeIgnoreCaseAndWarehouseIdNot(request.warehouseCode(), id)) {
            throw new ConflictException("Warehouse code '" + request.warehouseCode() + "' already exists.");
        }
        apply(warehouse, request);
        return WarehouseResponse.from(warehouseRepository.save(warehouse));
    }

    @Transactional
    public void delete(Long id) {
        Warehouse warehouse = find(id);
        boolean referenced = receiptRepository.existsByWarehouseWarehouseId(id)
                || issueRepository.existsByWarehouseWarehouseId(id)
                || transferRepository.existsByFromWarehouseWarehouseIdOrToWarehouseWarehouseId(id, id);
        if (referenced) {
            throw new ConflictException("Warehouse has stock movement history and cannot be deleted. Deactivate it instead.");
        }
        warehouseRepository.delete(warehouse);
    }

    private Warehouse find(Long id) {
        return warehouseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Warehouse with id " + id + " was not found."));
    }

    private void apply(Warehouse warehouse, WarehouseRequest request) {
        warehouse.setWarehouseCode(request.warehouseCode().trim());
        warehouse.setWarehouseName(request.warehouseName().trim());
        warehouse.setAddress(request.address() == null ? null : request.address().trim());
        warehouse.setCity(request.city() == null ? null : request.city().trim());
        warehouse.setContactPerson(request.contactPerson() == null ? null : request.contactPerson().trim());
        if (request.active() != null) {
            warehouse.setActive(request.active());
        }
    }
}
