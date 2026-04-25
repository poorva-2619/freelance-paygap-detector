package com.freelancedetector.controller;

import com.freelancedetector.dto.PaymentDTO;
import com.freelancedetector.dto.PaymentSummaryDTO;
import com.freelancedetector.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<List<PaymentDTO>> getPaymentsForProject(@RequestAttribute("userId") Long userId,
                                                                  @PathVariable("projectId") Long projectId) {
        return ResponseEntity.ok(paymentService.getPaymentsForProject(userId, projectId));
    }

    @PostMapping
    public ResponseEntity<PaymentDTO> logPayment(@RequestAttribute("userId") Long userId,
                                                 @Valid @RequestBody PaymentDTO request) {
        return ResponseEntity.ok(paymentService.createPayment(userId, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PaymentDTO> updatePayment(@RequestAttribute("userId") Long userId,
                                                    @PathVariable("id") Long id,
                                                    @Valid @RequestBody PaymentDTO request) {
        return ResponseEntity.ok(paymentService.updatePayment(userId, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePayment(@RequestAttribute("userId") Long userId,
                                              @PathVariable("id") Long id) {
        paymentService.deletePayment(userId, id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/summary")
    public ResponseEntity<PaymentSummaryDTO> getPaymentSummary(@RequestAttribute("userId") Long userId) {
        return ResponseEntity.ok(paymentService.getPaymentSummary(userId));
    }
}
