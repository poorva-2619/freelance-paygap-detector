package com.freelancedetector.repository;

import com.freelancedetector.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    @Query("SELECT SUM(p.amountReceived) FROM Payment p WHERE p.projectId IN :projectIds")
    BigDecimal sumAmountReceivedByProjectIds(@Param("projectIds") List<Long> projectIds);
    
    @Query("SELECT SUM(p.amountReceived) FROM Payment p WHERE p.projectId = :projectId")
    BigDecimal sumAmountReceivedByProjectId(@Param("projectId") Long projectId);

    List<Payment> findByProjectId(Long projectId);
}
