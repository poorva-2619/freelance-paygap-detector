package com.freelancedetector.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class PaymentSummaryDTO {
    private BigDecimal totalEarned;
    private BigDecimal totalPending;
    private BigDecimal overdueAmount;
    private Integer totalProjects;
    private Integer paidOnTimeCount;
    private Integer delayedCount;
}
