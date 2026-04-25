package com.freelancedetector.dto;

import lombok.Data;
import java.math.BigDecimal;
import jakarta.validation.constraints.NotBlank;
import java.util.List;

@Data
public class ClientDTO {
    private Long clientId;
    
    @NotBlank(message = "Client name is required")
    private String clientName;
    
    private String email;
    private String industry;
    private String country;
    
    private BigDecimal trustScore;
    
    private Integer totalProjects;
    private BigDecimal totalEarned;
    
    private List<ProjectDTO> projects; 
}
