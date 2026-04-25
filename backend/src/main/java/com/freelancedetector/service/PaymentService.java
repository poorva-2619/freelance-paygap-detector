package com.freelancedetector.service;

import com.freelancedetector.dto.PaymentDTO;
import com.freelancedetector.dto.PaymentSummaryDTO;
import com.freelancedetector.model.Payment;
import com.freelancedetector.model.Project;
import com.freelancedetector.repository.PaymentRepository;
import com.freelancedetector.repository.ProjectRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final ProjectRepository projectRepository;
    private final RiskCalculationService riskCalculationService; 

    public PaymentService(PaymentRepository paymentRepository, ProjectRepository projectRepository, RiskCalculationService riskCalculationService) {
        this.paymentRepository = paymentRepository;
        this.projectRepository = projectRepository;
        this.riskCalculationService = riskCalculationService;
    }

    public List<PaymentDTO> getPaymentsForProject(Long userId, Long projectId) {
        Project project = projectRepository.findByIdAndUserId(projectId, userId).orElseThrow(() -> new RuntimeException("Unauthorized"));
        return paymentRepository.findByProjectId(projectId).stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public PaymentDTO createPayment(Long userId, PaymentDTO request) {
        Project project = projectRepository.findByIdAndUserId(request.getProjectId(), userId).orElseThrow(() -> new RuntimeException("Unauthorized"));
        Payment payment = new Payment();
        BeanUtils.copyProperties(request, payment, "paymentId");
        Payment saved = paymentRepository.save(payment);
        riskCalculationService.calculateRisk(saved.getProjectId());
        return mapToDTO(saved);
    }

    public PaymentDTO updatePayment(Long userId, Long paymentId, PaymentDTO request) {
        Payment payment = paymentRepository.findById(paymentId).orElseThrow(() -> new RuntimeException("Not found"));
        projectRepository.findByIdAndUserId(payment.getProjectId(), userId).orElseThrow(() -> new RuntimeException("Unauthorized"));
        payment.setAmountReceived(request.getAmountReceived());
        payment.setPaymentDate(request.getPaymentDate());
        payment.setDueDate(request.getDueDate());
        if (request.getPaymentStatus() != null) payment.setPaymentStatus(request.getPaymentStatus());
        payment.setNotes(request.getNotes());
        Payment saved = paymentRepository.save(payment);
        riskCalculationService.calculateRisk(saved.getProjectId());
        return mapToDTO(saved);
    }

    public void deletePayment(Long userId, Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId).orElseThrow(() -> new RuntimeException("Not found"));
        projectRepository.findByIdAndUserId(payment.getProjectId(), userId).orElseThrow(() -> new RuntimeException("Unauthorized"));
        Long projectId = payment.getProjectId();
        paymentRepository.delete(payment);
        riskCalculationService.calculateRisk(projectId);
    }

    public PaymentSummaryDTO getPaymentSummary(Long userId) {
        List<Project> userProjects = projectRepository.findByUserId(userId);
        BigDecimal totalEarned = BigDecimal.ZERO;
        BigDecimal totalPending = BigDecimal.ZERO;
        BigDecimal overdueAmount = BigDecimal.ZERO;
        int paidOnTimeCount = 0;
        int delayedCount = 0;
        for (Project project : userProjects) {
            List<Payment> payments = paymentRepository.findByProjectId(project.getProjectId());
            BigDecimal projectPaid = payments.stream().map(p -> p.getAmountReceived() != null ? p.getAmountReceived() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add);
            totalEarned = totalEarned.add(projectPaid);
            BigDecimal projectAgreed = project.getAgreedAmount() != null ? project.getAgreedAmount() : BigDecimal.ZERO;
            BigDecimal projectPending = projectAgreed.subtract(projectPaid);
            if (projectPending.compareTo(BigDecimal.ZERO) < 0) projectPending = BigDecimal.ZERO;
            totalPending = totalPending.add(projectPending);
            if (project.getDeadline() != null && project.getDeadline().isBefore(LocalDate.now()) && projectPending.compareTo(BigDecimal.ZERO) > 0) {
                overdueAmount = overdueAmount.add(projectPending);
            }
            for (Payment payment : payments) {
                if (payment.getPaymentDate() != null && payment.getDueDate() != null) {
                    if (payment.getPaymentDate().isAfter(payment.getDueDate())) delayedCount++;
                    else paidOnTimeCount++;
                } else if (payment.getAmountReceived() != null && payment.getAmountReceived().compareTo(BigDecimal.ZERO) > 0) {
                    paidOnTimeCount++;
                }
            }
        }
        PaymentSummaryDTO dto = new PaymentSummaryDTO();
        dto.setTotalEarned(totalEarned);
        dto.setTotalPending(totalPending);
        dto.setOverdueAmount(overdueAmount);
        dto.setTotalProjects(userProjects.size());
        dto.setPaidOnTimeCount(paidOnTimeCount);
        dto.setDelayedCount(delayedCount);
        return dto;
    }

    private PaymentDTO mapToDTO(Payment payment) {
        PaymentDTO dto = new PaymentDTO(); BeanUtils.copyProperties(payment, dto); return dto;
    }
}
