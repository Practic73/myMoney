package org.example.mymoney.goal.dto;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;

@Value
@Builder
public class GoalResponse {
    Long id;
    String title;
    BigDecimal targetAmount;
    BigDecimal currentAmount;
    BigDecimal initialAmount;
    BigDecimal totalDeposits;
    String color;
    int progressPercent;
    boolean completed;
}
