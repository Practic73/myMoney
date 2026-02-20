package org.example.mymoney.stats;

import lombok.RequiredArgsConstructor;
import org.example.mymoney.transaction.TransactionRepository;
import org.example.mymoney.transaction.TransactionType;
import org.example.mymoney.user.CurrentUserService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class BalanceService {

    private static final BigDecimal ZERO = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

    private final TransactionRepository transactionRepository;
    private final CurrentUserService currentUserService;

    public BalanceResponse getBalance() {
        Long userId = currentUserService.getCurrentUser().getId();
        BigDecimal income = scale(transactionRepository.sumAmountByTypeAndUserId(userId, TransactionType.INCOME));
        BigDecimal expense = scale(transactionRepository.sumAmountByTypeAndUserId(userId, TransactionType.EXPENSE));
        BigDecimal transfers = scale(transactionRepository.sumAmountByTypeAndUserId(userId, TransactionType.TRANSFER_TO_GOAL));
        BigDecimal totalExpense = expense.add(transfers).setScale(2, RoundingMode.HALF_UP);
        BigDecimal balance = income.subtract(totalExpense).setScale(2, RoundingMode.HALF_UP);
        return BalanceResponse.builder()
                .totalIncome(income)
                .totalExpense(totalExpense)
                .currentBalance(balance)
                .build();
    }

    private BigDecimal scale(BigDecimal value) {
        if (value == null) {
            return ZERO;
        }
        return value.setScale(2, RoundingMode.HALF_UP);
    }
}
