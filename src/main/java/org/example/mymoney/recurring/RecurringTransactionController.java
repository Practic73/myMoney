package org.example.mymoney.recurring;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.mymoney.recurring.dto.RecurringTransactionRequest;
import org.example.mymoney.recurring.dto.RecurringTransactionResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/recurring")
@RequiredArgsConstructor
public class RecurringTransactionController {

    private final RecurringTransactionService recurringTransactionService;

    @GetMapping
    public ResponseEntity<List<RecurringTransactionResponse>> list() {
        return ResponseEntity.ok(recurringTransactionService.findAll());
    }

    @PostMapping
    public ResponseEntity<RecurringTransactionResponse> create(@Valid @RequestBody RecurringTransactionRequest request) {
        return ResponseEntity.ok(recurringTransactionService.create(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        recurringTransactionService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
