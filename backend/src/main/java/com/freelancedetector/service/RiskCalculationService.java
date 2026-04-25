package com.freelancedetector.service;

import com.freelancedetector.dto.RiskSummaryDTO;
import com.freelancedetector.model.*;
import com.freelancedetector.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class RiskCalculationService {

    private final ProjectRepository projectRepository;
    private final PaymentRepository paymentRepository;
    private final WorkLogRepository workLogRepository;
    private final RiskAssessmentRepository riskAssessmentRepository;
    private final ClientRepository clientRepository;

    public RiskCalculationService(ProjectRepository projectRepository, PaymentRepository paymentRepository,
                                  WorkLogRepository workLogRepository, RiskAssessmentRepository riskAssessmentRepository,
                                  ClientRepository clientRepository) {
        this.projectRepository = projectRepository;
        this.paymentRepository = paymentRepository;
        this.workLogRepository = workLogRepository;
        this.riskAssessmentRepository = riskAssessmentRepository;
        this.clientRepository = clientRepository;
    }

    @Transactional
    public RiskAssessment calculateRisk(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        
        List<Payment> payments = paymentRepository.findByProjectId(projectId);
        List<WorkLog> workLogs = workLogRepository.findByProjectId(projectId);

        // 1. UNDERPAYMENT SCORE (0-40 points)
        double totalPaid = payments.stream()
                .mapToDouble(p -> p.getAmountReceived() != null ? p.getAmountReceived().doubleValue() : 0.0).sum();
        double agreedAmt = project.getAgreedAmount() != null ? project.getAgreedAmount().doubleValue() : 0.0;
        double underpaymentRatio = agreedAmt > 0 ? (agreedAmt - totalPaid) / agreedAmt : 0;
        
        double underpaymentScore = 0;
        if ("COMPLETED".equals(project.getStatus()) && underpaymentRatio > 0.2) {
            underpaymentScore = Math.min(40, underpaymentRatio * 100);
        }

        // 2. PAYMENT DELAY SCORE (0-30 points)
        double delayScore = 0;
        for (Payment payment : payments) {
            if (payment.getDueDate() != null && payment.getPaymentDate() != null) {
                long daysLate = ChronoUnit.DAYS.between(payment.getDueDate(), payment.getPaymentDate());
                if (daysLate > 0) {
                    delayScore += Math.min(15, daysLate * 0.5);
                }
            }
            if ("OVERDUE".equals(payment.getPaymentStatus())) {
                delayScore += 15;
            }
        }
        delayScore = Math.min(30, delayScore);

        // 3. REVISION OVERLOAD SCORE (0-20 points)
        int totalRevisions = workLogs.stream()
                .mapToInt(w -> w.getRevisionsDone() != null ? w.getRevisionsDone() : 0).sum();
        double revisionScore = 0;
        int revisionLimit = project.getRevisionLimit() != null ? project.getRevisionLimit() : 0;
        if (revisionLimit > 0 && totalRevisions > revisionLimit) {
            double excessRatio = (double)(totalRevisions - revisionLimit) / revisionLimit;
            revisionScore = Math.min(20, excessRatio * 20);
        }

        // 4. UNPAID HOURS SCORE (0-10 points)
        double totalHoursWorked = workLogs.stream()
                .mapToDouble(w -> w.getHoursWorked() != null ? w.getHoursWorked().doubleValue() : 0.0).sum();
        double unpaidHoursScore = 0;
        int agreedHours = project.getAgreedHours() != null ? project.getAgreedHours() : 0;
        if (agreedHours > 0 && totalHoursWorked > agreedHours * 1.2) {
            double excessHours = totalHoursWorked - agreedHours;
            unpaidHoursScore = Math.min(10, excessHours * 0.5);
        }

        // TOTAL RISK SCORE
        double totalRiskScore = underpaymentScore + delayScore + revisionScore + unpaidHoursScore;

        // RISK LEVEL
        String riskLevel;
        if (totalRiskScore < 20) riskLevel = "LOW";
        else if (totalRiskScore < 45) riskLevel = "MEDIUM";
        else if (totalRiskScore < 70) riskLevel = "HIGH";
        else riskLevel = "CRITICAL";

        // Save to DB
        RiskAssessment assessment = riskAssessmentRepository.findByProjectId(projectId)
                .orElse(new RiskAssessment());

        assessment.setProjectId(project.getProjectId());
        assessment.setUnderpaymentScore(BigDecimal.valueOf(underpaymentScore).setScale(2, RoundingMode.HALF_UP));
        assessment.setDelayScore(BigDecimal.valueOf(delayScore).setScale(2, RoundingMode.HALF_UP));
        assessment.setRevisionScore(BigDecimal.valueOf(revisionScore).setScale(2, RoundingMode.HALF_UP));
        assessment.setUnpaidHoursScore(BigDecimal.valueOf(unpaidHoursScore).setScale(2, RoundingMode.HALF_UP));
        assessment.setTotalRiskScore(BigDecimal.valueOf(totalRiskScore).setScale(2, RoundingMode.HALF_UP));
        assessment.setRiskLevel(riskLevel);

        return riskAssessmentRepository.save(assessment);
    }
    
    public RiskSummaryDTO getRiskSummary(Long userId) {
        List<Project> userProjects = projectRepository.findByUserId(userId);
        RiskSummaryDTO summary = new RiskSummaryDTO();
        
        if (userProjects.isEmpty()) {
            return summary;
        }

        double totalScore = 0;
        int count = 0;
        int criticalCount = 0;
        int highCount = 0;
        int mediumCount = 0;
        int lowCount = 0;
        
        Map<Long, Double> clientRiskMap = new HashMap<>();

        for (Project p : userProjects) {
            Optional<RiskAssessment> optRisk = riskAssessmentRepository.findByProjectId(p.getProjectId());
            if (optRisk.isPresent()) {
                RiskAssessment risk = optRisk.get();
                double score = risk.getTotalRiskScore() != null ? risk.getTotalRiskScore().doubleValue() : 0;
                totalScore += score;
                count++;
                
                String level = risk.getRiskLevel();
                if ("CRITICAL".equals(level)) criticalCount++;
                else if ("HIGH".equals(level)) highCount++;
                else if ("MEDIUM".equals(level)) mediumCount++;
                else lowCount++;
                
                clientRiskMap.put(p.getClientId(), Math.max(clientRiskMap.getOrDefault(p.getClientId(), 0.0), score));
            }
        }
        
        summary.setAvgRiskScore(count > 0 ? totalScore / count : 0.0);
        BigDecimal roundedAvg = new BigDecimal(summary.getAvgRiskScore()).setScale(1, RoundingMode.HALF_UP);
        summary.setAvgRiskScore(roundedAvg.doubleValue());

        summary.setCriticalProjects(criticalCount);
        summary.setHighRiskProjects(highCount);
        summary.setMediumRiskProjects(mediumCount);
        summary.setLowRiskProjects(lowCount);
        
        Long worstClientId = null;
        double worstClientScore = -1;
        for (Map.Entry<Long, Double> entry : clientRiskMap.entrySet()) {
            if (entry.getValue() > worstClientScore) {
                worstClientScore = entry.getValue();
                worstClientId = entry.getKey();
            }
        }
        
        if (worstClientId != null) {
            summary.setMostRiskyClientId(worstClientId);
            summary.setMostRiskyClientScore(new BigDecimal(worstClientScore).setScale(1, RoundingMode.HALF_UP).doubleValue());
            clientRepository.findById(worstClientId).ifPresent(c -> {
                summary.setMostRiskyClient(c.getClientName());
            });
        }
        
        return summary;
    }
}
