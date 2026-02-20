package org.example.mymoney.transaction;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public interface TransactionRepository extends JpaRepository<Transaction, Long>, JpaSpecificationExecutor<Transaction> {

    @Query("select coalesce(sum(t.amount), 0) from Transaction t where t.user.id = :userId and t.type = :type")
    BigDecimal sumAmountByTypeAndUserId(@Param("userId") Long userId, @Param("type") TransactionType type);

    @Query("""
            select coalesce(sum(t.amount), 0)
            from Transaction t
            where t.user.id = :userId
              and t.type = :type
              and t.transactionDate between :start and :end
            """)
    BigDecimal sumAmountByTypeAndUserIdBetween(@Param("userId") Long userId,
                                               @Param("type") TransactionType type,
                                               @Param("start") LocalDateTime start,
                                               @Param("end") LocalDateTime end);
}

