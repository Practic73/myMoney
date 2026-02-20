package org.example.mymoney.transaction.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.example.mymoney.transaction.TransactionType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Set;

@Data
public class TransactionRequest {
    @NotNull
    private BigDecimal amount;

    private String description;

    @NotNull
    private TransactionType type;

    @NotNull
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime transactionDate;

    @NotNull
    private Long categoryId;

    private Set<String> tags;

    private Long goalId;
}

