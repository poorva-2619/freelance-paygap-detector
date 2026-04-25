package com.freelancedetector.controller;

import com.freelancedetector.dto.WorkLogDTO;
import com.freelancedetector.service.WorkLogService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/worklogs")
public class WorkLogController {

    private final WorkLogService workLogService;

    public WorkLogController(WorkLogService workLogService) {
        this.workLogService = workLogService;
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<List<WorkLogDTO>> getWorkLogsForProject(@RequestAttribute("userId") Long userId,
                                                                  @PathVariable("projectId") Long projectId) {
        return ResponseEntity.ok(workLogService.getWorkLogsForProject(userId, projectId));
    }

    @PostMapping
    public ResponseEntity<WorkLogDTO> addWorkLog(@RequestAttribute("userId") Long userId,
                                                 @Valid @RequestBody WorkLogDTO request) {
        return ResponseEntity.ok(workLogService.createWorkLog(userId, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteWorkLog(@RequestAttribute("userId") Long userId,
                                              @PathVariable("id") Long id) {
        workLogService.deleteWorkLog(userId, id);
        return ResponseEntity.noContent().build();
    }
}
