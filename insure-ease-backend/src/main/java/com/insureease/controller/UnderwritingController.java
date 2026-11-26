package com.insureease.controller;

import com.insureease.dto.request.ReviewUnderwritingRequest;
import com.insureease.dto.response.ApiResponse;
import com.insureease.dto.response.UnderwritingResponse;
import com.insureease.service.CorporateClientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/underwriting")
@RequiredArgsConstructor
public class UnderwritingController {

    private final CorporateClientService service;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','INSURANCE_MANAGER')")
    public ResponseEntity<ApiResponse<List<UnderwritingResponse>>> getApplications() {
        return ResponseEntity.ok(ApiResponse.success("Underwriting applications fetched",
            service.getUnderwritingApplications(null)));
    }

    @PutMapping("/{id}/review")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','INSURANCE_MANAGER')")
    public ResponseEntity<ApiResponse<UnderwritingResponse>> review(
            @PathVariable Long id, @Valid @RequestBody ReviewUnderwritingRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Underwriting application reviewed",
            service.reviewUnderwriting(id, request)));
    }
}
