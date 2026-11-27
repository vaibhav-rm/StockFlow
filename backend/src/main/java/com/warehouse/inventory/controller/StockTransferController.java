package com.warehouse.inventory.controller;

import com.warehouse.inventory.dto.StockTransferRequest;
import com.warehouse.inventory.dto.StockTransferResponse;
import com.warehouse.inventory.dto.TransferStatusRequest;
import com.warehouse.inventory.service.StockTransferService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/stock-transfers")
public class StockTransferController {

    private final StockTransferService transferService;

    public StockTransferController(StockTransferService transferService) {
        this.transferService = transferService;
    }

    @GetMapping
    public List<StockTransferResponse> list(@RequestParam(required = false) String search) {
        return transferService.list(search);
    }

    @GetMapping("/{id}")
    public StockTransferResponse get(@PathVariable Long id) {
        return transferService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StockTransferResponse create(@Valid @RequestBody StockTransferRequest request) {
        return transferService.create(request);
    }

    @PutMapping("/{id}")
    public StockTransferResponse update(@PathVariable Long id, @Valid @RequestBody StockTransferRequest request) {
        return transferService.update(id, request);
    }

    @PatchMapping("/{id}/status")
    public StockTransferResponse updateStatus(@PathVariable Long id, @Valid @RequestBody TransferStatusRequest request) {
        return transferService.updateStatus(id, request.status());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        transferService.delete(id);
    }
}
