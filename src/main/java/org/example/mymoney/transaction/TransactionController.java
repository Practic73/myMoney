package org.example.mymoney.transaction;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.mymoney.transaction.dto.TransactionRequest;
import org.example.mymoney.transaction.dto.TransactionResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
    public ResponseEntity<List<TransactionResponse>> list(@RequestParam(value = "limit", required = false) Integer limit) {
        return ResponseEntity.ok(transactionService.findAll(limit));
    }
}

