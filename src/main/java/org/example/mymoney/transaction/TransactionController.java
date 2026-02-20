package org.example.mymoney.transaction;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.mymoney.transaction.dto.TransactionRequest;
import org.example.mymoney.transaction.dto.TransactionResponse;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping
    public ResponseEntity<TransactionResponse> create(@Valid @RequestBody TransactionRequest request) {
        return ResponseEntity.ok(transactionService.create(request));
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponse>> list(
            @RequestParam(value = "limit", required = false) Integer limit,
            @RequestParam(value = "startDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(value = "endDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(value = "searchQuery", required = false) String searchQuery,
            @RequestParam(value = "categoryId", required = false) Long categoryId,
            @RequestParam(value = "tags", required = false) List<String> tags
    ) {
        return ResponseEntity.ok(transactionService.findAll(limit, startDate, endDate, searchQuery, categoryId, tags));
    }
}

