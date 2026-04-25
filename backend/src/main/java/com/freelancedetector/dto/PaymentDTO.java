package com.freelancedetector.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class PaymentDTO {
    private Long paymentId;
    private Long projectId;
    private BigDecimal amountReceived;
    private LocalDate paymentDate;
    private LocalDate dueDate;
    private String paymentStatus;
    private String notes;
}
