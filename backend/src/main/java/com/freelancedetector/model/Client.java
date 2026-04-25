package com.freelancedetector.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "clients")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Client {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "client_id")
    private Long clientId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "client_name", nullable = false)
    private String clientName;

    private String email;
    private String industry;
    private String country;

    @Column(name = "trust_score")
    private BigDecimal trustScore = new BigDecimal("100.00");

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;
}
