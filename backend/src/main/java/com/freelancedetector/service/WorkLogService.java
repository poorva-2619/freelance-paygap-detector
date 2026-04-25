package com.freelancedetector.service;

import com.freelancedetector.dto.WorkLogDTO;
import com.freelancedetector.model.Project;
import com.freelancedetector.model.WorkLog;
import com.freelancedetector.repository.ProjectRepository;
import com.freelancedetector.repository.WorkLogRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class WorkLogService {

    private final WorkLogRepository workLogRepository;
    private final ProjectRepository projectRepository;
    private final RiskCalculationService riskCalculationService; 

    public WorkLogService(WorkLogRepository workLogRepository, ProjectRepository projectRepository, RiskCalculationService riskCalculationService) {
        this.workLogRepository = workLogRepository;
        this.projectRepository = projectRepository;
        this.riskCalculationService = riskCalculationService;
    }

    public List<WorkLogDTO> getWorkLogsForProject(Long userId, Long projectId) {
        projectRepository.findByIdAndUserId(projectId, userId).orElseThrow(() -> new RuntimeException("Unauthorized"));
        return workLogRepository.findByProjectId(projectId).stream().map(this::mapToDTO).collect(Collectors.toList());
    }

    public WorkLogDTO createWorkLog(Long userId, WorkLogDTO request) {
        projectRepository.findByIdAndUserId(request.getProjectId(), userId).orElseThrow(() -> new RuntimeException("Unauthorized"));
        WorkLog log = new WorkLog();
        BeanUtils.copyProperties(request, log, "logId");
        WorkLog saved = workLogRepository.save(log);
        riskCalculationService.calculateRisk(saved.getProjectId());
        return mapToDTO(saved);
    }

    public void deleteWorkLog(Long userId, Long logId) {
        WorkLog log = workLogRepository.findById(logId).orElseThrow(() -> new RuntimeException("Not found"));
        projectRepository.findByIdAndUserId(log.getProjectId(), userId).orElseThrow(() -> new RuntimeException("Unauthorized"));
        Long projectId = log.getProjectId();
        workLogRepository.delete(log);
        riskCalculationService.calculateRisk(projectId);
    }

    private WorkLogDTO mapToDTO(WorkLog log) {
        WorkLogDTO dto = new WorkLogDTO(); BeanUtils.copyProperties(log, dto); return dto;
    }
}
