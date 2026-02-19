package org.example.mymoney.recurring;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RecurringTransactionRepository extends JpaRepository<RecurringTransaction, Long> {

    List<RecurringTransaction> findAllByUserIdOrderByNextExecutionDateAsc(Long userId);

    Optional<RecurringTransaction> findByIdAndUserId(Long id, Long userId);

    @Query("""
            select r from RecurringTransaction r
            where r.enabled = true
              and r.nextExecutionDate <= :currentDate
            """)
    List<RecurringTransaction> findDueTransactions(@Param("currentDate") LocalDate currentDate);
}
