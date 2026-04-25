package com.freelancedetector.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data 
@NoArgsConstructor
@AllArgsConstructor
public class MonthlyEarningDTO {
    private String month;
    private BigDecimal amount;
}
