package com.freelancedetector.service;

import com.freelancedetector.dto.*;
import com.freelancedetector.model.*;
import com.freelancedetector.repository.*;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProjectService {
    private final ProjectRepository projectRepository;
    private final ClientRepository clientRepository;
    private final PaymentRepository paymentRepository;
    private final WorkLogRepository workLogRepository;
    private final RiskAssessmentRepository riskAssessmentRepository;
    private final RiskCalculationService riskCalculationService; 

    public ProjectService(ProjectRepository projectRepository, ClientRepository clientRepository,
                          PaymentRepository paymentRepository, WorkLogRepository workLogRepository,
                          RiskAssessmentRepository riskAssessmentRepository, RiskCalculationService riskCalculationService) {
        this.projectRepository = projectRepository;
        this.clientRepository = clientRepository;
        this.paymentRepository = paymentRepository;
        this.workLogRepository = workLogRepository;
        this.riskAssessmentRepository = riskAssessmentRepository;
        this.riskCalculationService = riskCalculationService;
    }

    public List<ProjectDTO> getAllProjectsForUser(Long userId) {
        return projectRepository.findByUserId(userId).stream()
                .map(p -> enrichProjectDTO(mapToProjectDTO(p), p, false)).collect(Collectors.toList());
    }

    public ProjectDTO getProjectDetails(Long userId, Long projectId) {
        Project project = projectRepository.findByIdAndUserId(projectId, userId).orElseThrow(() -> new RuntimeException("Project not found or unauthorized"));
        return enrichProjectDTO(mapToProjectDTO(project), project, true);
    }

    public ProjectDTO createProject(Long userId, ProjectDTO request) {
        clientRepository.findByIdAndUserId(request.getClientId(), userId).orElseThrow(() -> new RuntimeException("Client not found or unauthorized"));
        Project project = new Project();
        BeanUtils.copyProperties(request, project, "projectId", "clientId");
        project.setUserId(userId);
        project.setClientId(request.getClientId());
        if (project.getStatus() == null) project.setStatus("ONGOING");
        Project saved = projectRepository.save(project);
        riskCalculationService.calculateRisk(saved.getProjectId());
        return enrichProjectDTO(mapToProjectDTO(saved), saved, false);
    }

    public ProjectDTO updateProject(Long userId, Long projectId, ProjectDTO request) {
        Project project = projectRepository.findByIdAndUserId(projectId, userId).orElseThrow(() -> new RuntimeException("Project not found or unauthorized"));
        project.setTitle(request.getTitle());
        project.setDescription(request.getDescription());
        project.setProjectType(request.getProjectType());
        project.setAgreedAmount(request.getAgreedAmount());
        if (request.getAgreedHours() != null) project.setAgreedHours(request.getAgreedHours());
        if (request.getRevisionLimit() != null) project.setRevisionLimit(request.getRevisionLimit());
        project.setDeadline(request.getDeadline());
        project.setStartDate(request.getStartDate());
        project.setCompletionDate(request.getCompletionDate());
        if (request.getStatus() != null) project.setStatus(request.getStatus());
        Project saved = projectRepository.save(project);
        riskCalculationService.calculateRisk(saved.getProjectId());
        return enrichProjectDTO(mapToProjectDTO(saved), saved, false);
    }

    public ProjectDTO updateProjectStatus(Long userId, Long projectId, String status) {
        Project project = projectRepository.findByIdAndUserId(projectId, userId).orElseThrow(() -> new RuntimeException("Project not found or unauthorized"));
        project.setStatus(status);
        Project saved = projectRepository.save(project);
        riskCalculationService.calculateRisk(saved.getProjectId());
        return enrichProjectDTO(mapToProjectDTO(saved), saved, false);
    }

    public void deleteProject(Long userId, Long projectId) {
        Project project = projectRepository.findByIdAndUserId(projectId, userId).orElseThrow(() -> new RuntimeException("Project not found or unauthorized"));
        projectRepository.delete(project);
    }

    private ProjectDTO mapToProjectDTO(Project project) {
        ProjectDTO dto = new ProjectDTO();
        BeanUtils.copyProperties(project, dto);
        return dto;
    }

    private ProjectDTO enrichProjectDTO(ProjectDTO dto, Project project, boolean includeDetails) {
        clientRepository.findById(project.getClientId()).ifPresent(client -> dto.setClientName(client.getClientName()));
        BigDecimal totalPaid = paymentRepository.sumAmountReceivedByProjectId(project.getProjectId());
        if (totalPaid == null) totalPaid = BigDecimal.ZERO;
        dto.setTotalPaid(totalPaid);
        BigDecimal pendingAmount = project.getAgreedAmount() != null ? project.getAgreedAmount().subtract(totalPaid) : BigDecimal.ZERO;
        dto.setPendingAmount(pendingAmount.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : pendingAmount);
        BigDecimal totalHours = workLogRepository.sumHoursWorkedByProjectId(project.getProjectId());
        if (totalHours == null) totalHours = BigDecimal.ZERO;
        dto.setTotalHoursWorked(totalHours);
        if (totalHours.compareTo(BigDecimal.ZERO) > 0) {
            dto.setEffectiveHourlyRate(totalPaid.divide(totalHours, 2, RoundingMode.HALF_UP));
        } else {
            dto.setEffectiveHourlyRate(BigDecimal.ZERO);
        }
        riskAssessmentRepository.findByProjectId(project.getProjectId()).ifPresent(risk -> {
            dto.setRiskLevel(risk.getRiskLevel());
            dto.setTotalRiskScore(risk.getTotalRiskScore());
        });
        if (includeDetails) {
            dto.setPayments(paymentRepository.findByProjectId(project.getProjectId()).stream().map(p -> {
                PaymentDTO d = new PaymentDTO(); BeanUtils.copyProperties(p, d); return d;
            }).collect(Collectors.toList()));
            dto.setWorkLogs(workLogRepository.findByProjectId(project.getProjectId()).stream().map(w -> {
                WorkLogDTO d = new WorkLogDTO(); BeanUtils.copyProperties(w, d); return d;
            }).collect(Collectors.toList()));
            riskAssessmentRepository.findByProjectId(project.getProjectId()).ifPresent(risk -> {
                RiskAssessmentDTO rdto = new RiskAssessmentDTO(); BeanUtils.copyProperties(risk, rdto); dto.setRiskAssessment(rdto);
            });
        }
        return dto;
    }
}
