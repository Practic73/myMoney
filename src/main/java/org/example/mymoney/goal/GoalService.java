package org.example.mymoney.goal;

import lombok.RequiredArgsConstructor;
import org.example.mymoney.goal.dto.GoalDepositRequest;
import org.example.mymoney.goal.dto.GoalRequest;
import org.example.mymoney.goal.dto.GoalResponse;
import org.example.mymoney.transaction.Transaction;
import org.example.mymoney.transaction.TransactionRepository;
import org.example.mymoney.transaction.TransactionType;
import org.example.mymoney.user.CurrentUserService;
import org.example.mymoney.user.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@RequiredArgsConstructor
public class GoalService {

    private final GoalRepository goalRepository;
    private final TransactionRepository transactionRepository;
    private final CurrentUserService currentUserService;

    @Transactional
    public GoalResponse create(GoalRequest request) {
        User user = currentUserService.getCurrentUser();
        BigDecimal initialAmount = scaleAllowZero(request.getInitialAmount());
        Goal goal = Goal.builder()
                .title(request.getTitle())
                .targetAmount(scale(request.getTargetAmount()))
                .initialAmount(initialAmount)
                .currentAmount(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                .color(request.getColor())
                .user(user)
                .build();
        return toResponse(goalRepository.save(goal));
    }

    @Transactional(readOnly = true)
    public List<GoalResponse> list() {
        User user = currentUserService.getCurrentUser();
        return goalRepository.findAllByUserIdOrderByIdDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<GoalResponse> topGoals(int limit) {
        User user = currentUserService.getCurrentUser();
        return goalRepository.findAllByUserIdOrderByIdDesc(user.getId())
                .stream()
                .sorted(Comparator.comparing(this::progressFraction).reversed())
                .limit(limit)
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public void delete(Long goalId) {
        User user = currentUserService.getCurrentUser();
        Goal goal = goalRepository.findByIdAndUserId(goalId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Goal not found"));
        goalRepository.delete(goal);
    }

    @Transactional
    public GoalResponse deposit(Long goalId, GoalDepositRequest request) {
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(BAD_REQUEST, "Amount must be positive");
        }
        User user = currentUserService.getCurrentUser();
        Goal goal = goalRepository.findByIdAndUserId(goalId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Goal not found"));

        BigDecimal scaledAmount = scale(request.getAmount());
        BigDecimal currentAmount = goal.getCurrentAmount() == null
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : goal.getCurrentAmount();
        goal.setCurrentAmount(currentAmount.add(scaledAmount).setScale(2, RoundingMode.HALF_UP));
        goalRepository.save(goal);

        Transaction transaction = Transaction.builder()
                .amount(scaledAmount)
                .description("Перевод в цель \"" + goal.getTitle() + "\"")
                .type(TransactionType.TRANSFER_TO_GOAL)
                .transactionDate(LocalDateTime.now())
                .goal(goal)
                .user(user)
                .tags(Set.of("goal"))
                .build();
        transactionRepository.save(transaction);

        return toResponse(goal);
    }

    @Transactional(readOnly = true)
    public Goal findOwnedGoal(Long goalId, Long userId) {
        if (goalId == null) {
            return null;
        }
        return goalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Goal not found"));
    }

    private GoalResponse toResponse(Goal goal) {
        BigDecimal deposits = safeAmount(goal.getCurrentAmount());
        BigDecimal initial = safeAmount(goal.getInitialAmount());
        BigDecimal saved = initial.add(deposits);
        BigDecimal progress = BigDecimal.ZERO;
        if (goal.getTargetAmount().compareTo(BigDecimal.ZERO) > 0) {
            progress = saved
                    .multiply(BigDecimal.valueOf(100))
                    .divide(goal.getTargetAmount(), 0, RoundingMode.DOWN);
        }
        int percent = Math.min(100, progress.intValue());
        return GoalResponse.builder()
                .id(goal.getId())
                .title(goal.getTitle())
                .targetAmount(goal.getTargetAmount())
                .currentAmount(saved)
                .initialAmount(initial)
                .totalDeposits(deposits)
                .color(goal.getColor())
                .progressPercent(percent)
                .completed(percent >= 100)
                .build();
    }

    private BigDecimal scale(BigDecimal value) {
        if (value == null) {
            throw new ResponseStatusException(BAD_REQUEST, "Amount must be provided");
        }
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal scaleAllowZero(BigDecimal value) {
        if (value == null) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal safeAmount(BigDecimal value) {
        if (value == null) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal progressFraction(Goal goal) {
        if (goal.getTargetAmount() == null || goal.getTargetAmount().compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }
        BigDecimal saved = safeAmount(goal.getInitialAmount()).add(safeAmount(goal.getCurrentAmount()));
        return saved.divide(goal.getTargetAmount(), 4, RoundingMode.HALF_UP);
    }
}
