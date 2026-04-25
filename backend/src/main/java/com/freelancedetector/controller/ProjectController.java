package com.freelancedetector.controller;

import com.freelancedetector.dto.ProjectDTO;
import com.freelancedetector.dto.ProjectStatusUpdateDTO;
import com.freelancedetector.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public ResponseEntity<List<ProjectDTO>> getAllProjects(@RequestAttribute("userId") Long userId) {
        return ResponseEntity.ok(projectService.getAllProjectsForUser(userId));
    }

    @PostMapping
    public ResponseEntity<ProjectDTO> createProject(@RequestAttribute("userId") Long userId,
                                                    @Valid @RequestBody ProjectDTO request) {
        return ResponseEntity.ok(projectService.createProject(userId, request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectDTO> getProjectDetails(@RequestAttribute("userId") Long userId,
                                                        @PathVariable("id") Long id) {
        return ResponseEntity.ok(projectService.getProjectDetails(userId, id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectDTO> updateProject(@RequestAttribute("userId") Long userId,
                                                    @PathVariable("id") Long id,
                                                    @Valid @RequestBody ProjectDTO request) {
        return ResponseEntity.ok(projectService.updateProject(userId, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(@RequestAttribute("userId") Long userId,
                                              @PathVariable("id") Long id) {
        projectService.deleteProject(userId, id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ProjectDTO> updateProjectStatus(@RequestAttribute("userId") Long userId,
                                                          @PathVariable("id") Long id,
                                                          @Valid @RequestBody ProjectStatusUpdateDTO request) {
        return ResponseEntity.ok(projectService.updateProjectStatus(userId, id, request.getStatus()));
    }
}
