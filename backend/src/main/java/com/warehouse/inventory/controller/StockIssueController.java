package com.warehouse.inventory.controller;

import com.warehouse.inventory.dto.StockIssueRequest;
import com.warehouse.inventory.dto.StockIssueResponse;
import com.warehouse.inventory.service.StockIssueService;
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
@RequestMapping("/api/stock-issues")
public class StockIssueController {

    private final StockIssueService issueService;

    public StockIssueController(StockIssueService issueService) {
        this.issueService = issueService;
    }

    @GetMapping
    public List<StockIssueResponse> list(@RequestParam(required = false) String search) {
        return issueService.list(search);
    }

    @GetMapping("/{id}")
    public StockIssueResponse get(@PathVariable Long id) {
        return issueService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StockIssueResponse create(@Valid @RequestBody StockIssueRequest request) {
        return issueService.create(request);
    }

    @PutMapping("/{id}")
    public StockIssueResponse update(@PathVariable Long id, @Valid @RequestBody StockIssueRequest request) {
        return issueService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        issueService.delete(id);
    }
}
