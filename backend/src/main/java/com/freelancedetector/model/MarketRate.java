package com.freelancedetector.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "market_rates")
@Data
public class MarketRate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "rate_id")
    private Long rateId;

    @Column(nullable = false)
    private String specialization;

    @Column(name = "experience_level", nullable = false)
    private String experienceLevel;

    @Column(name = "benchmark_hourly_rate", nullable = false)
    private BigDecimal benchmarkHourlyRate;

    private String country = "India";
}
