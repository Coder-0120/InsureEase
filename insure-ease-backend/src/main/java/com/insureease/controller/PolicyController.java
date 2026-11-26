package com.insureease.controller;

import com.insureease.dto.request.EnrollPolicyRequest;
import com.insureease.dto.request.ReviewPolicyRequest;
import com.insureease.dto.response.ApiResponse;
import com.insureease.dto.response.PolicyResponse;
import com.insureease.enums.PolicyStatus;
import com.insureease.service.PolicyService;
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
@RequestMapping("/api/policies")
@RequiredArgsConstructor
@Tag(name = "Policies", description = "Policy enrollment, tracking, and admin review")
public class PolicyController {

    private final PolicyService policyService;

    @PostMapping("/enroll")
    @Operation(summary = "Enroll current user in a policy plan")
    public ResponseEntity<ApiResponse<PolicyResponse>> enroll(@Valid @RequestBody EnrollPolicyRequest request) {
        PolicyResponse response = policyService.enrollInPlan(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Enrolled in policy plan successfully", response));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current user's enrolled policies")
    public ResponseEntity<ApiResponse<List<PolicyResponse>>> getMyPolicies() {
        return ResponseEntity.ok(ApiResponse.success("Enrolled policies fetched", policyService.getMyPolicies()));
    }

    @PutMapping("/{id}/cancel")
    @Operation(summary = "Cancel a pending enrolled policy")
    public ResponseEntity<ApiResponse<PolicyResponse>> cancelMyPolicy(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Policy cancelled", policyService.cancelMyPolicy(id)));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','AGENT','INSURANCE_MANAGER')")
    @Operation(summary = "Get all users' enrolled policies (Admin/Agent)")
    public ResponseEntity<ApiResponse<List<PolicyResponse>>> getAllPolicies(
            @RequestParam(required = false) PolicyStatus status) {
        return ResponseEntity.ok(ApiResponse.success("All policies fetched", policyService.getAllPolicies(status)));
    }

    @PutMapping("/{id}/review")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','INSURANCE_MANAGER')")
    @Operation(summary = "Approve or reject a pending policy enrollment")
    public ResponseEntity<ApiResponse<PolicyResponse>> reviewPolicy(
            @PathVariable Long id,
            @Valid @RequestBody ReviewPolicyRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Policy reviewed", policyService.reviewPolicy(id, request)));
    }
}
