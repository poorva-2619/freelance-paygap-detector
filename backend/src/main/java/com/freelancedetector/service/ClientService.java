package com.freelancedetector.service;

import com.freelancedetector.dto.ClientDTO;
import com.freelancedetector.dto.ProjectDTO;
import com.freelancedetector.model.Client;
import com.freelancedetector.model.Project;
import com.freelancedetector.model.RiskAssessment;
import com.freelancedetector.repository.ClientRepository;
import com.freelancedetector.repository.PaymentRepository;
import com.freelancedetector.repository.ProjectRepository;
import com.freelancedetector.repository.RiskAssessmentRepository;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ClientService {

    private final ClientRepository clientRepository;
    private final ProjectRepository projectRepository;
    private final PaymentRepository paymentRepository;
    private final RiskAssessmentRepository riskAssessmentRepository;

    public ClientService(ClientRepository clientRepository, ProjectRepository projectRepository, 
                         PaymentRepository paymentRepository, RiskAssessmentRepository riskAssessmentRepository) {
        this.clientRepository = clientRepository;
        this.projectRepository = projectRepository;
        this.paymentRepository = paymentRepository;
        this.riskAssessmentRepository = riskAssessmentRepository;
    }

    public List<ClientDTO> getAllClientsForUser(Long userId) {
        List<Client> clients = clientRepository.findByUserId(userId);
        return clients.stream().map(client -> {
            ClientDTO dto = new ClientDTO();
            BeanUtils.copyProperties(client, dto);
            
            List<Project> projects = projectRepository.findByClientIdAndUserId(client.getClientId(), userId);
            dto.setTotalProjects(projects.size());
            
            List<Long> projectIds = projects.stream().map(Project::getProjectId).collect(Collectors.toList());
            if (!projectIds.isEmpty()) {
                BigDecimal earned = paymentRepository.sumAmountReceivedByProjectIds(projectIds);
                dto.setTotalEarned(earned != null ? earned : BigDecimal.ZERO);
            } else {
                dto.setTotalEarned(BigDecimal.ZERO);
            }
            
            return dto;
        }).collect(Collectors.toList());
    }

    public ClientDTO createClient(Long userId, ClientDTO request) {
        Client client = new Client();
        client.setUserId(userId);
        client.setClientName(request.getClientName());
        client.setEmail(request.getEmail());
        client.setIndustry(request.getIndustry());
        client.setCountry(request.getCountry());
        client.setTrustScore(new BigDecimal("100.00")); 

        Client saved = clientRepository.save(client);
        
        ClientDTO response = new ClientDTO();
        BeanUtils.copyProperties(saved, response);
        response.setTotalProjects(0);
        response.setTotalEarned(BigDecimal.ZERO);
        return response;
    }

    public ClientDTO updateClient(Long userId, Long clientId, ClientDTO request) {
        Client client = clientRepository.findByIdAndUserId(clientId, userId)
                .orElseThrow(() -> new RuntimeException("Client not found or unauthorized"));

        client.setClientName(request.getClientName());
        client.setEmail(request.getEmail());
        client.setIndustry(request.getIndustry());
        client.setCountry(request.getCountry());

        Client updated = clientRepository.save(client);
        ClientDTO response = new ClientDTO();
        BeanUtils.copyProperties(updated, response);
        return response;
    }

    public void deleteClient(Long userId, Long clientId) {
        Client client = clientRepository.findByIdAndUserId(clientId, userId)
                .orElseThrow(() -> new RuntimeException("Client not found or unauthorized"));
        clientRepository.delete(client);
    }

    public ClientDTO getClientDetails(Long userId, Long clientId) {
        Client client = clientRepository.findByIdAndUserId(clientId, userId)
                .orElseThrow(() -> new RuntimeException("Client not found or unauthorized"));

        List<Project> projects = projectRepository.findByClientIdAndUserId(clientId, userId);
        
        List<Long> projectIds = projects.stream().map(Project::getProjectId).collect(Collectors.toList());
        BigDecimal averageRisk = BigDecimal.ZERO;
        
        if (!projectIds.isEmpty()) {
            List<RiskAssessment> risks = riskAssessmentRepository.findByProjectIdIn(projectIds);
            if (!risks.isEmpty()) {
                BigDecimal totalRisk = risks.stream()
                        .map(r -> r.getTotalRiskScore() != null ? r.getTotalRiskScore() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                averageRisk = totalRisk.divide(new BigDecimal(risks.size()), 2, RoundingMode.HALF_UP);
            }
        }
        
        BigDecimal trustScore = new BigDecimal("100").subtract(averageRisk);
        if (trustScore.compareTo(BigDecimal.ZERO) < 0) {
            trustScore = BigDecimal.ZERO;
        }
        
        trustScore = trustScore.setScale(2, RoundingMode.HALF_UP);
        client.setTrustScore(trustScore);
        
        clientRepository.save(client);

        ClientDTO dto = new ClientDTO();
        BeanUtils.copyProperties(client, dto);
        
        dto.setTotalProjects(projects.size());
        if (!projectIds.isEmpty()) {
            BigDecimal earned = paymentRepository.sumAmountReceivedByProjectIds(projectIds);
            dto.setTotalEarned(earned != null ? earned : BigDecimal.ZERO);
        } else {
            dto.setTotalEarned(BigDecimal.ZERO);
        }
        
        List<ProjectDTO> projectDTOs = projects.stream().map(p -> {
            ProjectDTO pd = new ProjectDTO();
            BeanUtils.copyProperties(p, pd);
            return pd;
        }).collect(Collectors.toList());
        
        dto.setProjects(projectDTOs);
        
        return dto;
    }
}
