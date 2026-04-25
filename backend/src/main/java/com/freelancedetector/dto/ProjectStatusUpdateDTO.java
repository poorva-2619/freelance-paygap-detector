package com.freelancedetector.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class ProjectStatusUpdateDTO {
    @NotBlank
    private String status;
}
