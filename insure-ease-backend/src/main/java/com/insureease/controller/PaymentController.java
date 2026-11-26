package com.insureease.controller;

import com.insureease.dto.request.PaymentRequest;
import com.insureease.dto.response.ApiResponse;
import com.insureease.dto.response.PaymentResponse;
import com.insureease.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Policy premium payments")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    @Operation(summary = "Pay premium for an enrolled policy")
    public ResponseEntity<ApiResponse<PaymentResponse>> payPremium(@Valid @RequestBody PaymentRequest request) {
        PaymentResponse response = paymentService.payPremium(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Payment processed successfully", response));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current user's payment history")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getMyPayments() {
        return ResponseEntity.ok(ApiResponse.success("Payments fetched", paymentService.getMyPayments()));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','FINANCE_OFFICER')")
    @Operation(summary = "Get all payments (Admin)")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getAllPayments() {
        return ResponseEntity.ok(ApiResponse.success("All payments fetched", paymentService.getAllPayments()));
    }
}
