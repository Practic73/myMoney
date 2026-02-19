package org.example.mymoney.stats;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;

@Value
@Builder
public class BalanceResponse {
    BigDecimal totalIncome;
    BigDecimal totalExpense;
    BigDecimal currentBalance;
}
