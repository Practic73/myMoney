package org.example.mymoney.dashboard;

import lombok.Builder;
import lombok.Value;
import org.example.mymoney.goal.dto.GoalResponse;
import org.example.mymoney.recurring.dto.RecurringTransactionResponse;
import org.example.mymoney.stats.BalanceResponse;

import java.math.BigDecimal;
import java.util.List;

@Value
@Builder
public class DashboardSummaryResponse {
    BalanceResponse balance;
    BigDecimal weeklySpending;
    List<RecurringTransactionResponse> upcomingRecurring;
    List<GoalResponse> topGoals;
}
