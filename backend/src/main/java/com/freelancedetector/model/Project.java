package com.freelancedetector.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "projects")
@Data
public class Project {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "project_id")
    private Long projectId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "client_id", nullable = false)
    private Long clientId;

    @Column(nullable = false)
    private String title;

    private String description;

    @Column(name = "project_type", nullable = false)
    private String projectType;

    @Column(name = "agreed_amount", nullable = false)
    private BigDecimal agreedAmount;

    @Column(name = "agreed_hours")
    private Integer agreedHours = 0;

    @Column(name = "revision_limit")
    private Integer revisionLimit = 3;

    private LocalDate deadline;
    
    @Column(name = "start_date")
    private LocalDate startDate;
    
    @Column(name = "completion_date")
    private LocalDate completionDate;

    private String status = "ONGOING";

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;
}
