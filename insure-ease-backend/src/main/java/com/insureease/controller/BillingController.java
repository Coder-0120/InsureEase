package com.insureease.controller;

import com.insureease.dto.request.CreateInvoiceRequest;
import com.insureease.dto.request.RecordInvoicePaymentRequest;
import com.insureease.dto.response.ApiResponse;
import com.insureease.dto.response.InvoiceResponse;
import com.insureease.dto.response.PaymentResponse;
import com.insureease.dto.response.PolicyResponse;
import com.insureease.service.BillingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class BillingController {

    private final BillingService billingService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','FINANCE_OFFICER')")
    public ResponseEntity<ApiResponse<InvoiceResponse>> create(
            @Valid @RequestBody CreateInvoiceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Invoice generated", billingService.createInvoice(request)));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','FINANCE_OFFICER')")
    public ResponseEntity<ApiResponse<List<InvoiceResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success("Invoices fetched", billingService.getAllInvoices()));
    }

    @GetMapping("/policies")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','FINANCE_OFFICER')")
    public ResponseEntity<ApiResponse<List<PolicyResponse>>> getBillablePolicies() {
        return ResponseEntity.ok(ApiResponse.success("Group policies fetched",
            billingService.getBillablePolicies()));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<List<InvoiceResponse>>> getMine() {
        return ResponseEntity.ok(ApiResponse.success("Company invoices fetched",
            billingService.getInvoicesForCurrentClient()));
    }

    @PostMapping("/payments")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','FINANCE_OFFICER')")
    public ResponseEntity<ApiResponse<PaymentResponse>> recordPayment(
            @Valid @RequestBody RecordInvoicePaymentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Payment recorded", billingService.recordPayment(request)));
    }

    @GetMapping("/payments")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','FINANCE_OFFICER')")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getPayments() {
        return ResponseEntity.ok(ApiResponse.success("Invoice payments fetched",
            billingService.getAllInvoicePayments()));
    }

    @GetMapping("/payments/my")
    @PreAuthorize("hasRole('CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<List<PaymentResponse>>> getMyPayments() {
        return ResponseEntity.ok(ApiResponse.success("Company payments fetched",
            billingService.getPaymentsForCurrentClient()));
    }
}
