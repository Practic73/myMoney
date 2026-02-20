package org.example.mymoney.dashboard;

import lombok.RequiredArgsConstructor;
import org.example.mymoney.goal.GoalService;
import org.example.mymoney.goal.dto.GoalResponse;
import org.example.mymoney.recurring.RecurringTransactionService;
import org.example.mymoney.recurring.dto.RecurringTransactionResponse;
import org.example.mymoney.stats.BalanceResponse;
import org.example.mymoney.stats.BalanceService;
import org.example.mymoney.transaction.TransactionRepository;
import org.example.mymoney.transaction.TransactionType;
import org.example.mymoney.user.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private static final LocalTime DAY_END = LocalTime.of(23, 59, 59);

    private final BalanceService balanceService;
    private final RecurringTransactionService recurringTransactionService;
    private final GoalService goalService;
    private final TransactionRepository transactionRepository;
    private final CurrentUserService currentUserService;

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary() {
        BalanceResponse balance = balanceService.getBalance();
        List<RecurringTransactionResponse> upcoming = recurringTransactionService.findUpcoming(3);
        List<GoalResponse> topGoals = goalService.topGoals(2);
        BigDecimal weeklySpending = calculateWeeklySpending();
        return DashboardSummaryResponse.builder()
                .balance(balance)
                .weeklySpending(weeklySpending)
                .upcomingRecurring(upcoming)
                .topGoals(topGoals)
                .build();
    }

    private BigDecimal calculateWeeklySpending() {
        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate weekEnd = today.with(TemporalAdjusters.nextOrSame(DayOfWeek.SUNDAY));
        LocalDateTime start = weekStart.atStartOfDay();
        LocalDateTime end = weekEnd.atTime(DAY_END);
        Long userId = currentUserService.getCurrentUser().getId();
        BigDecimal expenses = transactionRepository.sumAmountByTypeAndUserIdBetween(userId, TransactionType.EXPENSE, start, end);
        return expenses == null ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP) : expenses.setScale(2, RoundingMode.HALF_UP);
    }
}
