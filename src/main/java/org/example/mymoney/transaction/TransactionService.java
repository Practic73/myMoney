package org.example.mymoney.transaction;

import lombok.RequiredArgsConstructor;
import org.example.mymoney.category.Category;
import org.example.mymoney.category.CategoryRepository;
import org.example.mymoney.transaction.dto.TransactionRequest;
import org.example.mymoney.transaction.dto.TransactionResponse;
import org.example.mymoney.user.CurrentUserService;
import org.example.mymoney.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private static final LocalTime DAY_END = LocalTime.of(23, 59, 59);

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final CurrentUserService currentUserService;

    @Transactional
    public TransactionResponse create(TransactionRequest request) {
        User user = currentUserService.getCurrentUser();
        Category category = categoryRepository.findByIdAndUserId(request.getCategoryId(), user.getId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Category not found"));

        Transaction transaction = Transaction.builder()
                .amount(request.getAmount())
                .description(request.getDescription())
                .type(request.getType())
                .transactionDate(request.getTransactionDate())
                .category(category)
                .user(user)
                .build();
        return toResponse(transactionRepository.save(transaction));
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> findAll(Integer limit, LocalDate startDate, LocalDate endDate) {
        User user = currentUserService.getCurrentUser();
        LocalDateTime start = startDate != null ? startDate.atStartOfDay() : null;
        LocalDateTime end = endDate != null ? endDate.atTime(DAY_END) : null;
        List<Transaction> transactions = transactionRepository.findAllByUserIdAndDateRange(user.getId(), start, end);
        long max = limit != null && limit > 0 ? limit : transactions.size();
        return transactions.stream()
                .limit(max)
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private TransactionResponse toResponse(Transaction transaction) {
        return TransactionResponse.builder()
                .id(transaction.getId())
                .amount(transaction.getAmount())
                .description(transaction.getDescription())
                .type(transaction.getType())
                .transactionDate(transaction.getTransactionDate())
                .categoryId(transaction.getCategory().getId())
                .categoryName(transaction.getCategory().getName())
                .favoriteCategory(transaction.getCategory().isFavorite())
                .recurring(transaction.isRecurring())
                .build();
    }
}
