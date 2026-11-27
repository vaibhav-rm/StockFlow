package com.warehouse.inventory.controller;

import com.warehouse.inventory.dto.StockReceiptRequest;
import com.warehouse.inventory.dto.StockReceiptResponse;
import com.warehouse.inventory.service.StockReceiptService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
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
@RequestMapping("/api/stock-receipts")
public class StockReceiptController {

    private final StockReceiptService receiptService;

    public StockReceiptController(StockReceiptService receiptService) {
        this.receiptService = receiptService;
    }

    @GetMapping
    public List<StockReceiptResponse> list(@RequestParam(required = false) String search) {
        return receiptService.list(search);
    }

    @GetMapping("/{id}")
    public StockReceiptResponse get(@PathVariable Long id) {
        return receiptService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StockReceiptResponse create(@Valid @RequestBody StockReceiptRequest request) {
        return receiptService.create(request);
    }

    @PutMapping("/{id}")
    public StockReceiptResponse update(@PathVariable Long id, @Valid @RequestBody StockReceiptRequest request) {
        return receiptService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        receiptService.delete(id);
    }
}
