package com.freelancedetector.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class WorkLogDTO {
    private Long logId;
    private Long projectId;
    private LocalDate workDate;
    private BigDecimal hoursWorked;
    private Integer revisionsDone;
    private String tasksCompleted;
    private String notes;
}
