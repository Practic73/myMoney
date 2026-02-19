package org.example.mymoney.recurring.dto;

import lombok.Builder;
import lombok.Value;
import org.example.mymoney.recurring.RecurringFrequency;
import org.example.mymoney.transaction.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDate;

@Value
@Builder
public class RecurringTransactionResponse {
    Long id;
    BigDecimal amount;
    String description;
    TransactionType type;
    RecurringFrequency frequency;
    LocalDate nextExecutionDate;
    Long categoryId;
    String categoryName;
}
