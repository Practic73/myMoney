package org.example.mymoney.goal.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class GoalRequest {
    @NotBlank
    private String title;

    @NotNull
    @DecimalMin(value = "0.01")
    private BigDecimal targetAmount;

    @DecimalMin(value = "0.00")
    private BigDecimal initialAmount;

    @NotBlank
    private String color;
}
