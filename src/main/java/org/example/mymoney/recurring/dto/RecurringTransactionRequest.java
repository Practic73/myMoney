package org.example.mymoney.recurring.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.example.mymoney.recurring.RecurringFrequency;
import org.example.mymoney.transaction.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class RecurringTransactionRequest {

    @NotNull
    private BigDecimal amount;

    private String description;

    @NotNull
    private TransactionType type;

    @NotNull
    private RecurringFrequency frequency;

    @NotNull
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate nextExecutionDate;

    @NotNull
    private Long categoryId;
}
