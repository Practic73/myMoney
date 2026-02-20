package org.example.mymoney.recurring;

import lombok.RequiredArgsConstructor;
import org.example.mymoney.category.Category;
import org.example.mymoney.category.CategoryRepository;
import org.example.mymoney.recurring.dto.RecurringTransactionRequest;
import org.example.mymoney.recurring.dto.RecurringTransactionResponse;
import org.example.mymoney.transaction.Transaction;
import org.example.mymoney.transaction.TransactionRepository;
import org.example.mymoney.user.CurrentUserService;
import org.example.mymoney.user.User;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@RequiredArgsConstructor
public class RecurringTransactionService {

    private final RecurringTransactionRepository recurringTransactionRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final CurrentUserService currentUserService;

    @Transactional
    public RecurringTransactionResponse create(RecurringTransactionRequest request) {
        User user = currentUserService.getCurrentUser();
        Category category = categoryRepository.findByIdAndUserId(request.getCategoryId(), user.getId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Category not found"));

        RecurringTransaction recurringTransaction = RecurringTransaction.builder()
                .amount(request.getAmount())
                .description(request.getDescription())
                .type(request.getType())
                .frequency(request.getFrequency())
                .nextExecutionDate(request.getNextExecutionDate())
                .category(category)
                .user(user)
                .enabled(true)
                .build();
        return toResponse(recurringTransactionRepository.save(recurringTransaction));
    }

    @Transactional(readOnly = true)
    public List<RecurringTransactionResponse> findAll() {
        User user = currentUserService.getCurrentUser();
        return recurringTransactionRepository.findAllByUserIdOrderByNextExecutionDateAsc(user.getId())
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<RecurringTransactionResponse> findUpcoming(int limit) {
        User user = currentUserService.getCurrentUser();
        return recurringTransactionRepository.findAllByUserIdOrderByNextExecutionDateAsc(user.getId())
                .stream()
                .filter(RecurringTransaction::isEnabled)
                .filter(item -> !item.getNextExecutionDate().isBefore(LocalDate.now()))
                .limit(limit)
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void delete(Long id) {
        User user = currentUserService.getCurrentUser();
        RecurringTransaction transaction = recurringTransactionRepository.findByIdAndUserId(id, user.getId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Recurring template not found"));
        recurringTransactionRepository.delete(transaction);
    }

    @Scheduled(cron = "0 5 0 * * *")
    @Transactional
    public void processDueTransactions() {
        LocalDate today = LocalDate.now();
        List<RecurringTransaction> dueTransactions = recurringTransactionRepository.findDueTransactions(today);
        for (RecurringTransaction template : dueTransactions) {
            LocalDate executionDate = template.getNextExecutionDate();
            while (!executionDate.isAfter(today)) {
                Transaction transaction = Transaction.builder()
                        .amount(template.getAmount())
                        .description(template.getDescription())
                        .type(template.getType())
                        .transactionDate(executionDate.atStartOfDay())
                        .category(template.getCategory())
                        .user(template.getUser())
                        .recurring(true)
                        .build();
                transactionRepository.save(transaction);
                executionDate = calculateNextExecutionDate(executionDate, template.getFrequency());
            }
            template.setNextExecutionDate(executionDate);
        }
    }

    private LocalDate calculateNextExecutionDate(LocalDate current, RecurringFrequency frequency) {
        return switch (frequency) {
            case DAILY -> current.plusDays(1);
            case WEEKLY -> current.plusWeeks(1);
            case MONTHLY -> current.plusMonths(1);
        };
    }

    private RecurringTransactionResponse toResponse(RecurringTransaction entity) {
        return RecurringTransactionResponse.builder()
                .id(entity.getId())
                .amount(entity.getAmount())
                .description(entity.getDescription())
                .type(entity.getType())
                .frequency(entity.getFrequency())
                .nextExecutionDate(entity.getNextExecutionDate())
                .categoryId(entity.getCategory().getId())
                .categoryName(entity.getCategory().getName())
                .build();
    }
}
