package com.insureease.controller;

import com.insureease.dto.response.ApiResponse;
import com.insureease.dto.request.PolicyPlanRequest;
import com.insureease.entity.PolicyPlan;
import com.insureease.enums.PolicyCategory;
import com.insureease.service.PolicyPlanService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/plans")
@RequiredArgsConstructor
@Tag(name = "Policy Plans", description = "Insurance product plan management")
public class PolicyPlanController {

    private final PolicyPlanService policyPlanService;

    @GetMapping
    @Operation(summary = "Get all active policy plans (public)")
    public ResponseEntity<ApiResponse<List<PolicyPlan>>> getActivePlans(
            @RequestParam(required = false) PolicyCategory category) {
        List<PolicyPlan> plans = category != null
            ? policyPlanService.getPlansByCategory(category)
            : policyPlanService.getAllActivePlans();
        return ResponseEntity.ok(ApiResponse.success("Plans fetched", plans));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    @Operation(summary = "Get all policy products, including inactive products")
    public ResponseEntity<ApiResponse<List<PolicyPlan>>> getAllPlansForAdmin() {
        return ResponseEntity.ok(ApiResponse.success("All products fetched",
            policyPlanService.getAllPlansForAdmin()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get policy plan by ID")
    public ResponseEntity<ApiResponse<PolicyPlan>> getPlanById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Plan fetched", policyPlanService.getPlanById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ROLE_ADMIN','ROLE_SUPER_ADMIN')")
    @Operation(summary = "Create a new policy plan (Admin only)")
    public ResponseEntity<ApiResponse<PolicyPlan>> createPlan(@Valid @RequestBody PolicyPlanRequest plan) {
        PolicyPlan created = policyPlanService.createPlan(plan);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Plan created successfully", created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN','ROLE_SUPER_ADMIN')")
    @Operation(summary = "Update a policy plan (Admin only)")
    public ResponseEntity<ApiResponse<PolicyPlan>> updatePlan(
            @PathVariable Long id, @Valid @RequestBody PolicyPlanRequest plan) {
        return ResponseEntity.ok(ApiResponse.success("Plan updated", policyPlanService.updatePlan(id, plan)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN','ROLE_SUPER_ADMIN')")
    @Operation(summary = "Deactivate a policy plan (Admin only)")
    public ResponseEntity<ApiResponse<Void>> deactivatePlan(@PathVariable Long id) {
        policyPlanService.deactivatePlan(id);
        return ResponseEntity.ok(ApiResponse.success("Plan deactivated"));
    }

    @PutMapping("/{id}/activate")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> activatePlan(@PathVariable Long id) {
        policyPlanService.activatePlan(id);
        return ResponseEntity.ok(ApiResponse.success("Plan activated"));
    }
}
