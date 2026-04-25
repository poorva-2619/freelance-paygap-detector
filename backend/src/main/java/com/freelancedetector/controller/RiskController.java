package com.freelancedetector.controller;

import com.freelancedetector.dto.RiskSummaryDTO;
import com.freelancedetector.model.RiskAssessment;
import com.freelancedetector.repository.ProjectRepository;
import com.freelancedetector.repository.RiskAssessmentRepository;
import com.freelancedetector.service.RiskCalculationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/risk")
public class RiskController {

    private final RiskCalculationService riskCalculationService;
    private final ProjectRepository projectRepository;
    private final RiskAssessmentRepository riskAssessmentRepository;

    public RiskController(RiskCalculationService riskCalculationService, 
                          ProjectRepository projectRepository, RiskAssessmentRepository riskAssessmentRepository) {
        this.riskCalculationService = riskCalculationService;
        this.projectRepository = projectRepository;
        this.riskAssessmentRepository = riskAssessmentRepository;
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<RiskAssessment> getRiskForProject(@RequestAttribute("userId") Long userId,
                                                            @PathVariable("projectId") Long projectId) {
        projectRepository.findByIdAndUserId(projectId, userId).orElseThrow(() -> new RuntimeException("Unauthorized"));
        RiskAssessment risk = riskAssessmentRepository.findByProjectId(projectId).orElseThrow(() -> new RuntimeException("Not found"));
        return ResponseEntity.ok(risk);
    }

    @PostMapping("/calculate/{projectId}")
    public ResponseEntity<RiskAssessment> triggerCalculation(@RequestAttribute("userId") Long userId,
                                                             @PathVariable("projectId") Long projectId) {
        projectRepository.findByIdAndUserId(projectId, userId).orElseThrow(() -> new RuntimeException("Unauthorized"));
        return ResponseEntity.ok(riskCalculationService.calculateRisk(projectId));
    }

    @GetMapping("/summary")
    public ResponseEntity<RiskSummaryDTO> getRiskSummary(@RequestAttribute("userId") Long userId) {
        return ResponseEntity.ok(riskCalculationService.getRiskSummary(userId));
    }
}
