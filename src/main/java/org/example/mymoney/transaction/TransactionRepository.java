package org.example.mymoney.transaction;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findAllByUserIdOrderByTransactionDateDesc(Long userId);

    List<Transaction> findTop10ByUserIdOrderByTransactionDateDesc(Long userId);

    @Query("select coalesce(sum(t.amount), 0) from Transaction t where t.user.id = :userId and t.type = :type")
    BigDecimal sumAmountByTypeAndUserId(@Param("userId") Long userId, @Param("type") TransactionType type);
}

