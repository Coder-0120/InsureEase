package com.insureease.controller;

import com.insureease.dto.request.RenewalRequest;
import com.insureease.dto.request.ReviewRenewalRequest;
import com.insureease.dto.response.ApiResponse;
import com.insureease.dto.response.RenewalResponse;
import com.insureease.service.CorporateClientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class RenewalController {

    private final CorporateClientService service;

    @PostMapping("/policies/{policyId}/renewals")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CORPORATE_CLIENT','CUSTOMER')")
    public ResponseEntity<ApiResponse<RenewalResponse>> request(
            @PathVariable Long policyId, @Valid @RequestBody RenewalRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Renewal requested", service.requestRenewal(policyId, request)));
    }

    @GetMapping("/renewals")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','INSURANCE_MANAGER','CORPORATE_CLIENT','CUSTOMER')")
    public ResponseEntity<ApiResponse<List<RenewalResponse>>> getRenewals(
            @RequestParam(required = false) Long corporateClientId) {
        return ResponseEntity.ok(ApiResponse.success("Renewals fetched", service.getRenewals(corporateClientId)));
    }

    @PutMapping("/renewals/{id}/review")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','INSURANCE_MANAGER')")
    public ResponseEntity<ApiResponse<RenewalResponse>> review(
            @PathVariable Long id, @Valid @RequestBody ReviewRenewalRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Renewal reviewed", service.reviewRenewal(id, request)));
    }
}
