package com.freelancedetector.service;

import com.freelancedetector.dto.*;
import com.freelancedetector.model.*;
import com.freelancedetector.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final PaymentRepository paymentRepository;
    private final WorkLogRepository workLogRepository;
    private final RiskAssessmentRepository riskAssessmentRepository;
    private final ClientRepository clientRepository;
    private final MarketRateRepository marketRateRepository;

    public AnalyticsService(UserRepository userRepository, ProjectRepository projectRepository,
                            PaymentRepository paymentRepository, WorkLogRepository workLogRepository,
                            RiskAssessmentRepository riskAssessmentRepository, ClientRepository clientRepository,
                            MarketRateRepository marketRateRepository) {
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
        this.paymentRepository = paymentRepository;
        this.workLogRepository = workLogRepository;
        this.riskAssessmentRepository = riskAssessmentRepository;
        this.clientRepository = clientRepository;
        this.marketRateRepository = marketRateRepository;
    }

    public DashboardSummaryDTO getDashboardSummary(Long userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        List<Project> projects = projectRepository.findByUserId(userId);
        List<Client> clients = clientRepository.findByUserId(userId);
        
        BigDecimal totalEarned = BigDecimal.ZERO;
        BigDecimal totalPending = BigDecimal.ZERO;
        BigDecimal totalHoursWorked = BigDecimal.ZERO;

        int completed = 0;
        int ongoing = 0;
        
        List<Payment> allPayments = new ArrayList<>();
        Map<String, Integer> riskDistribution = new LinkedHashMap<>();
        riskDistribution.put("LOW", 0);
        riskDistribution.put("MEDIUM", 0);
        riskDistribution.put("HIGH", 0);
        riskDistribution.put("CRITICAL", 0);

        for (Project p : projects) {
            if ("COMPLETED".equals(p.getStatus())) completed++;
            else if ("ONGOING".equals(p.getStatus())) ongoing++;

            List<Payment> payments = paymentRepository.findByProjectId(p.getProjectId());
            allPayments.addAll(payments);

            BigDecimal projectPaid = payments.stream()
                    .map(pay -> pay.getAmountReceived() != null ? pay.getAmountReceived() : BigDecimal.ZERO)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            totalEarned = totalEarned.add(projectPaid);

            BigDecimal agreed = p.getAgreedAmount() != null ? p.getAgreedAmount() : BigDecimal.ZERO;
            BigDecimal pending = agreed.subtract(projectPaid);
            if (pending.compareTo(BigDecimal.ZERO) > 0) {
                totalPending = totalPending.add(pending);
            }

            BigDecimal hours = workLogRepository.sumHoursWorkedByProjectId(p.getProjectId());
            if (hours != null) totalHoursWorked = totalHoursWorked.add(hours);

            riskAssessmentRepository.findByProjectId(p.getProjectId()).ifPresent(risk -> {
                String level = risk.getRiskLevel() != null ? risk.getRiskLevel() : "LOW";
                riskDistribution.put(level, riskDistribution.getOrDefault(level, 0) + 1);
            });
        }

        BigDecimal avgHourlyRate = BigDecimal.ZERO;
        if (totalHoursWorked.compareTo(BigDecimal.ZERO) > 0) {
            avgHourlyRate = totalEarned.divide(totalHoursWorked, 2, RoundingMode.HALF_UP);
        } else if (user.getExpectedHourlyRate() != null) {
            avgHourlyRate = user.getExpectedHourlyRate();
        }

        BigDecimal marketBenchmarkRate = new BigDecimal("900.00");
        if (user.getSpecialization() != null && user.getExperienceLevel() != null) {
            Optional<MarketRate> rate = marketRateRepository.findBySpecializationAndExperienceLevel(user.getSpecialization(), user.getExperienceLevel().toString());
            if (rate.isPresent()) {
                marketBenchmarkRate = rate.get().getBenchmarkHourlyRate();
            }
        }

        BigDecimal payGapPercentage = BigDecimal.ZERO;
        if (marketBenchmarkRate.compareTo(BigDecimal.ZERO) > 0) {
            payGapPercentage = avgHourlyRate.subtract(marketBenchmarkRate)
                    .divide(marketBenchmarkRate, 4, RoundingMode.HALF_UP)
                    .multiply(new BigDecimal("100")).setScale(1, RoundingMode.HALF_UP);
        }

        DashboardSummaryDTO dto = new DashboardSummaryDTO();
        dto.setTotalEarned(totalEarned);
        dto.setTotalPending(totalPending);
        dto.setAvgHourlyRate(avgHourlyRate);
        dto.setMarketBenchmarkRate(marketBenchmarkRate);
        dto.setPayGapPercentage(payGapPercentage);
        dto.setTotalClients(clients.size());
        dto.setTotalProjects(projects.size());
        dto.setCompletedProjects(completed);
        dto.setOngoingProjects(ongoing);
        dto.setRiskDistribution(riskDistribution);
        dto.setMonthlyEarnings(calculateMonthlyEarnings(allPayments));

        return dto;
    }

    public PayGapAnalysisDTO getPayGapAnalysis(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        DashboardSummaryDTO dash = getDashboardSummary(userId);

        PayGapAnalysisDTO dto = new PayGapAnalysisDTO();
        dto.setUserHourlyRate(dash.getAvgHourlyRate());
        dto.setMarketRate(dash.getMarketBenchmarkRate());
        dto.setGapAmount(dash.getAvgHourlyRate().subtract(dash.getMarketBenchmarkRate()));
        dto.setGapPercentage(dash.getPayGapPercentage());
        dto.setSpecialization(user.getSpecialization());
        
        dto.setExperienceLevel(user.getExperienceLevel() != null ? user.getExperienceLevel().toString() : "MID");

        List<Object[]> communityRaw = userRepository.getCommunityPayGapData(user.getSpecialization());
        List<CommunityDataDTO> communityData = communityRaw.stream().map(row -> {
            String gender = row[0] != null ? row[0].toString() : "UNKNOWN";
            BigDecimal avgRate = row[1] != null ? new BigDecimal(row[1].toString()).setScale(2, RoundingMode.HALF_UP) : BigDecimal.ZERO;
            Long count = row[2] != null ? Long.parseLong(row[2].toString()) : 0L;
            return new CommunityDataDTO(gender, avgRate, count);
        }).collect(Collectors.toList());
        
        if (communityData.isEmpty()) {
            communityData.add(new CommunityDataDTO("MALE", dto.getMarketRate().multiply(new BigDecimal("1.05")).setScale(0, RoundingMode.HALF_UP), 12L));
            communityData.add(new CommunityDataDTO("FEMALE", dto.getMarketRate().multiply(new BigDecimal("0.85")).setScale(0, RoundingMode.HALF_UP), 15L));
            communityData.add(new CommunityDataDTO("NON_BINARY", dto.getMarketRate().multiply(new BigDecimal("0.95")).setScale(0, RoundingMode.HALF_UP), 4L));
        }
        dto.setCommunityData(communityData);

        List<Project> projects = projectRepository.findByUserId(userId);
        List<ProjectRateDTO> rateByProject = new ArrayList<>();
        for (Project p : projects) {
            BigDecimal projectPaid = paymentRepository.sumAmountReceivedByProjectId(p.getProjectId());
            if (projectPaid == null) projectPaid = BigDecimal.ZERO;
            BigDecimal hours = workLogRepository.sumHoursWorkedByProjectId(p.getProjectId());
            
            BigDecimal effRate = BigDecimal.ZERO;
            if (hours != null && hours.compareTo(BigDecimal.ZERO) > 0) {
                effRate = projectPaid.divide(hours, 2, RoundingMode.HALF_UP);
            }
            rateByProject.add(new ProjectRateDTO(p.getTitle(), effRate));
        }
        dto.setRateByProject(rateByProject);

        return dto;
    }

    public List<ClientPerformanceDTO> getClientPerformance(Long userId) {
        List<Client> clients = clientRepository.findByUserId(userId);
        return clients.stream().map(c -> {
            ClientPerformanceDTO dto = new ClientPerformanceDTO();
            dto.setClientName(c.getClientName());
            dto.setTrustScore(c.getTrustScore());
            
            List<Project> projects = projectRepository.findByClientIdAndUserId(c.getClientId(), userId);
            dto.setProjectCount(projects.size());

            BigDecimal totalPaid = BigDecimal.ZERO;
            double totalDelayDays = 0;
            int delayCount = 0;
            
            int maxRiskValue = 0;
            String computedRiskLevel = "LOW"; 

            for (Project p : projects) {
                Optional<RiskAssessment> optRisk = riskAssessmentRepository.findByProjectId(p.getProjectId());
                if (optRisk.isPresent()) {
                    String level = optRisk.get().getRiskLevel();
                    int val = "CRITICAL".equals(level) ? 4 : ("HIGH".equals(level) ? 3 : ("MEDIUM".equals(level) ? 2 : 1));
                    if (val > maxRiskValue) {
                        maxRiskValue = val;
                        computedRiskLevel = level;
                    }
                }

                List<Payment> payments = paymentRepository.findByProjectId(p.getProjectId());
                for (Payment pay : payments) {
                    if (pay.getAmountReceived() != null) totalPaid = totalPaid.add(pay.getAmountReceived());
                    if (pay.getDueDate() != null && pay.getPaymentDate() != null) {
                        long days = ChronoUnit.DAYS.between(pay.getDueDate(), pay.getPaymentDate());
                        if (days > 0) {
                            totalDelayDays += days;
                            delayCount++;
                        }
                    }
                }
            }

            dto.setTotalPaid(totalPaid);
            dto.setAvgPaymentDelay(delayCount > 0 ? (totalDelayDays / delayCount) : 0.0);
            dto.setRiskLevel(computedRiskLevel);
            
            return dto;
        }).collect(Collectors.toList());
    }

    public List<MonthlyEarningDTO> getMonthlyEarnings(Long userId) {
        List<Project> projects = projectRepository.findByUserId(userId);
        List<Payment> allPayments = new ArrayList<>();
        projects.forEach(p -> allPayments.addAll(paymentRepository.findByProjectId(p.getProjectId())));
        return calculateMonthlyEarnings(allPayments);
    }

    private List<MonthlyEarningDTO> calculateMonthlyEarnings(List<Payment> payments) {
        Map<String, BigDecimal> monthlyTotals = new LinkedHashMap<>();
        
        LocalDate now = LocalDate.now();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM");
        
        for (int i = 11; i >= 0; i--) {
            LocalDate monthDate = now.minusMonths(i);
            monthlyTotals.put(monthDate.format(formatter), BigDecimal.ZERO); // Using just 'Jan' format
        }

        for (Payment p : payments) {
            if (p.getPaymentDate() != null && p.getAmountReceived() != null) {
                String key = p.getPaymentDate().format(formatter);
                if (monthlyTotals.containsKey(key)) {
                    monthlyTotals.put(key, monthlyTotals.get(key).add(p.getAmountReceived()));
                }
            }
        }

        return monthlyTotals.entrySet().stream()
                .map(e -> new MonthlyEarningDTO(e.getKey(), e.getValue()))
                .collect(Collectors.toList());
    }
}
