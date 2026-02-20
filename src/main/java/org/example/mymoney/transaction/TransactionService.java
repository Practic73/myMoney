package org.example.mymoney.transaction;

import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.example.mymoney.category.Category;
import org.example.mymoney.category.CategoryRepository;
import org.example.mymoney.goal.Goal;
import org.example.mymoney.goal.GoalRepository;
import org.example.mymoney.transaction.dto.TransactionRequest;
import org.example.mymoney.transaction.dto.TransactionResponse;
import org.example.mymoney.user.CurrentUserService;
import org.example.mymoney.user.User;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.CollectionUtils;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private static final LocalTime DAY_END = LocalTime.of(23, 59, 59);

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final GoalRepository goalRepository;
    private final CurrentUserService currentUserService;

    @Transactional
    public TransactionResponse create(TransactionRequest request) {
        User user = currentUserService.getCurrentUser();
        Category category = categoryRepository.findByIdAndUserId(request.getCategoryId(), user.getId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Category not found"));

        Goal goal = null;
        if (request.getGoalId() != null) {
            goal = goalRepository.findByIdAndUserId(request.getGoalId(), user.getId())
                    .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Goal not found"));
        }

        Transaction transaction = Transaction.builder()
                .amount(request.getAmount())
                .description(request.getDescription())
                .type(request.getType())
                .transactionDate(request.getTransactionDate())
                .category(category)
                .goal(goal)
                .tags(normalizeTags(request.getTags()))
                .user(user)
                .build();
        return toResponse(transactionRepository.save(transaction));
    }

    @Transactional(readOnly = true)
    public List<TransactionResponse> findAll(Integer limit,
                                             LocalDate startDate,
                                             LocalDate endDate,
                                             String searchQuery,
                                             Long categoryId,
                                             List<String> tagFilters) {
        User user = currentUserService.getCurrentUser();
        Specification<Transaction> specification = Specification
                .where(byUser(user.getId()))
                .and(occurredAfter(startDate))
                .and(occurredBefore(endDate))
                .and(descriptionContains(searchQuery))
                .and(categoryEquals(categoryId))
                .and(hasTags(tagFilters));

        List<Transaction> transactions = transactionRepository.findAll(specification,
                Sort.by(Sort.Direction.DESC, "transactionDate"));
        long max = limit != null && limit > 0 ? limit : transactions.size();
        return transactions.stream()
                .limit(max)
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private TransactionResponse toResponse(Transaction transaction) {
        Category category = transaction.getCategory();
        Goal goal = transaction.getGoal();
        Set<String> tags = transaction.getTags() == null
                ? Collections.emptySet()
                : new LinkedHashSet<>(transaction.getTags());
        return TransactionResponse.builder()
                .id(transaction.getId())
                .amount(transaction.getAmount())
                .description(transaction.getDescription())
                .type(transaction.getType())
                .transactionDate(transaction.getTransactionDate())
                .categoryId(category != null ? category.getId() : null)
                .categoryName(category != null ? category.getName() : null)
                .favoriteCategory(category != null && category.isFavorite())
                .recurring(transaction.isRecurring())
                .tags(Collections.unmodifiableSet(tags))
                .goalId(goal != null ? goal.getId() : null)
                .goalTitle(goal != null ? goal.getTitle() : null)
                .goalColor(goal != null ? goal.getColor() : null)
                .goalTargetAmount(goal != null ? goal.getTargetAmount() : null)
                .goalCurrentAmount(goal != null ? goal.getCurrentAmount() : null)
                .build();
    }

    private Set<String> normalizeTags(Set<String> tags) {
        if (CollectionUtils.isEmpty(tags)) {
            return new LinkedHashSet<>();
        }
        return tags.stream()
                .map(tag -> tag == null ? "" : tag.trim())
                .filter(StringUtils::hasText)
                .map(tag -> tag.length() > 30 ? tag.substring(0, 30) : tag)
                .collect(Collectors.toCollection(LinkedHashSet::new));
    }

    private Specification<Transaction> byUser(Long userId) {
        return (root, query, cb) -> cb.equal(root.get("user").get("id"), userId);
    }

    private Specification<Transaction> occurredAfter(LocalDate startDate) {
        if (startDate == null) {
            return null;
        }
        LocalDateTime start = startDate.atStartOfDay();
        return (root, query, cb) -> cb.greaterThanOrEqualTo(root.get("transactionDate"), start);
    }

    private Specification<Transaction> occurredBefore(LocalDate endDate) {
        if (endDate == null) {
            return null;
        }
        LocalDateTime end = endDate.atTime(DAY_END);
        return (root, query, cb) -> cb.lessThanOrEqualTo(root.get("transactionDate"), end);
    }

    private Specification<Transaction> descriptionContains(String searchQuery) {
        if (!StringUtils.hasText(searchQuery)) {
            return null;
        }
        String pattern = "%" + searchQuery.trim().toLowerCase() + "%";
        return (root, query, cb) -> cb.like(
                cb.lower(cb.coalesce(root.get("description"), "")),
                pattern
        );
    }

    private Specification<Transaction> categoryEquals(Long categoryId) {
        if (categoryId == null) {
            return null;
        }
        return (root, query, cb) -> cb.equal(root.get("category").get("id"), categoryId);
    }

    private Specification<Transaction> hasTags(List<String> tagFilters) {
        if (CollectionUtils.isEmpty(tagFilters)) {
            return null;
        }
        List<String> normalized = tagFilters.stream()
                .map(tag -> tag == null ? "" : tag.trim())
                .filter(StringUtils::hasText)
                .collect(Collectors.toList());
        if (normalized.isEmpty()) {
            return null;
        }
        return (root, query, cb) -> {
            query.distinct(true);
            Predicate predicate = cb.conjunction();
            for (String tag : normalized) {
                predicate = cb.and(predicate, cb.isMember(tag, root.get("tags")));
            }
            return predicate;
        };
    }
}
