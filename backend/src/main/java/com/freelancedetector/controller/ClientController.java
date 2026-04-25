package com.freelancedetector.controller;

import com.freelancedetector.dto.ClientDTO;
import com.freelancedetector.service.ClientService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clients")
public class ClientController {

    private final ClientService clientService;

    public ClientController(ClientService clientService) {
        this.clientService = clientService;
    }

    @GetMapping
    public ResponseEntity<List<ClientDTO>> getAllClients(@RequestAttribute("userId") Long userId) {
        return ResponseEntity.ok(clientService.getAllClientsForUser(userId));
    }

    @PostMapping
    public ResponseEntity<ClientDTO> createClient(@RequestAttribute("userId") Long userId,
                                                  @Valid @RequestBody ClientDTO request) {
        return ResponseEntity.ok(clientService.createClient(userId, request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClientDTO> getClientDetails(@RequestAttribute("userId") Long userId,
                                                      @PathVariable("id") Long id) {
        return ResponseEntity.ok(clientService.getClientDetails(userId, id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClientDTO> updateClient(@RequestAttribute("userId") Long userId,
                                                  @PathVariable("id") Long id,
                                                  @Valid @RequestBody ClientDTO request) {
        return ResponseEntity.ok(clientService.updateClient(userId, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteClient(@RequestAttribute("userId") Long userId,
                                             @PathVariable("id") Long id) {
        clientService.deleteClient(userId, id);
        return ResponseEntity.noContent().build();
    }
}
