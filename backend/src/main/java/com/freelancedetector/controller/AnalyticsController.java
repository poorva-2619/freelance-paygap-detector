package com.freelancedetector.controller;

import com.freelancedetector.dto.*;
import com.freelancedetector.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardSummaryDTO> getDashboardData(@RequestAttribute("userId") Long userId) {
        return ResponseEntity.ok(analyticsService.getDashboardSummary(userId));
    }

    @GetMapping("/paygap")
    public ResponseEntity<PayGapAnalysisDTO> getPayGapAnalysis(@RequestAttribute("userId") Long userId) {
        return ResponseEntity.ok(analyticsService.getPayGapAnalysis(userId));
    }

    @GetMapping("/clients")
    public ResponseEntity<List<ClientPerformanceDTO>> getClientPerformance(@RequestAttribute("userId") Long userId) {
        return ResponseEntity.ok(analyticsService.getClientPerformance(userId));
    }

    @GetMapping("/monthly")
    public ResponseEntity<List<MonthlyEarningDTO>> getMonthlyBreakdown(@RequestAttribute("userId") Long userId) {
        return ResponseEntity.ok(analyticsService.getMonthlyEarnings(userId));
    }
}
