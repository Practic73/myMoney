package org.example.mymoney.transaction.dto;

import lombok.Builder;
import lombok.Value;
import org.example.mymoney.transaction.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Set;

@Value
@Builder
public class TransactionResponse {
    Long id;
    BigDecimal amount;
    String description;
    TransactionType type;
    LocalDateTime transactionDate;
    Long categoryId;
    String categoryName;
    boolean favoriteCategory;
    boolean recurring;
    Set<String> tags;
    Long goalId;
    String goalTitle;
    String goalColor;
    BigDecimal goalTargetAmount;
    BigDecimal goalCurrentAmount;
}

