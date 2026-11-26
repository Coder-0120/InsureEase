package com.insureease.controller;

import com.insureease.dto.request.*;
import com.insureease.dto.response.*;
import com.insureease.service.CorporateClientService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/corporate-clients")
@RequiredArgsConstructor
@Tag(name = "Corporate clients")
public class CorporateClientController {

    private final CorporateClientService service;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CorporateClientResponse>> create(
            @Valid @RequestBody CorporateClientRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Corporate client created", service.createCorporateClient(request)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CorporateClientResponse>> update(
            @PathVariable Long id, @Valid @RequestBody CorporateClientRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Corporate client updated",
            service.updateCorporateClient(id, request)));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CorporateClientResponse>> updateStatus(
            @PathVariable Long id, @Valid @RequestBody UpdateCorporateStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Corporate client status updated",
            service.updateCorporateStatus(id, request.getStatus())));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<CorporateClientResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success("Corporate clients fetched", service.getAllCorporateClients()));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<CorporateClientResponse>> getMine() {
        return ResponseEntity.ok(ApiResponse.success("Corporate client fetched", service.getMyCorporateClient()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<CorporateClientResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Corporate client fetched", service.getCorporateClient(id)));
    }

    @PutMapping("/{id}/contacts/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CorporateClientResponse>> assignContact(
            @PathVariable Long id, @PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success("Corporate account assigned", service.assignContact(id, userId)));
    }

    @GetMapping("/{id}/employees")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getEmployees(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Employees fetched", service.getEmployees(id)));
    }

    @PostMapping("/{id}/employees")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<UserResponse>> createEmployee(
            @PathVariable Long id, @Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Employee created", service.createEmployee(id, request)));
    }

    @PutMapping("/{id}/employees/{employeeId}/status")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<UserResponse>> updateEmployeeStatus(
            @PathVariable Long id, @PathVariable Long employeeId,
            @Valid @RequestBody UpdateEmployeeStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Employee status updated",
            service.updateEmployeeStatus(id, employeeId, request.getStatus())));
    }

    @PostMapping("/{id}/underwriting")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<UnderwritingResponse>> submitUnderwriting(
            @PathVariable Long id, @Valid @RequestBody UnderwritingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Underwriting application submitted", service.submitUnderwriting(id, request)));
    }

    @GetMapping("/{id}/underwriting")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CORPORATE_CLIENT','INSURANCE_MANAGER')")
    public ResponseEntity<ApiResponse<List<UnderwritingResponse>>> getCompanyApplications(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Underwriting applications fetched",
            service.getUnderwritingApplications(id)));
    }

    @GetMapping("/{id}/policies")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<List<PolicyResponse>>> getPolicies(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Group policies fetched", service.getCorporatePolicies(id)));
    }

    @PostMapping("/{id}/policies/{policyId}/enrollments")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<List<EnrollmentResponse>>> enrollEmployees(
            @PathVariable Long id, @PathVariable Long policyId,
            @Valid @RequestBody EnrollEmployeesRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Employees enrolled",
                service.enrollEmployees(id, policyId, request)));
    }

    @GetMapping("/{id}/enrollments")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<List<EnrollmentResponse>>> getEnrollments(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Employee enrollments fetched",
            service.getCompanyEnrollments(id)));
    }
}
