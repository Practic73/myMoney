package org.example.mymoney.goal;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.mymoney.goal.dto.GoalDepositRequest;
import org.example.mymoney.goal.dto.GoalRequest;
import org.example.mymoney.goal.dto.GoalResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/goals")
@RequiredArgsConstructor
public class GoalController {

    private final GoalService goalService;

    @GetMapping
    public ResponseEntity<List<GoalResponse>> list() {
        return ResponseEntity.ok(goalService.list());
    }

    @PostMapping
    public ResponseEntity<GoalResponse> create(@Valid @RequestBody GoalRequest request) {
        return ResponseEntity.ok(goalService.create(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        goalService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/deposit")
    public ResponseEntity<GoalResponse> deposit(@PathVariable Long id, @Valid @RequestBody GoalDepositRequest request) {
        return ResponseEntity.ok(goalService.deposit(id, request));
    }
}
