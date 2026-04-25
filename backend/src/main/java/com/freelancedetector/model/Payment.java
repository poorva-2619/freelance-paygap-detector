package com.freelancedetector.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Data
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "payment_id")
    private Long paymentId;

    @Column(name = "project_id", nullable = false)
    private Long projectId;

    @Column(name = "amount_received", nullable = false)
    private BigDecimal amountReceived;

    @Column(name = "payment_date", nullable = false)
    private LocalDate paymentDate;
    
    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "payment_status")
    private String paymentStatus = "PENDING"; 

    private String notes;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;
}
