package com.insureease.controller;

import com.insureease.dto.response.AdminStatsResponse;
import com.insureease.dto.response.AdminReportResponse;
import com.insureease.dto.response.ApiResponse;
import com.insureease.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Admin dashboard and analytics")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ROLE_ADMIN','ROLE_SUPER_ADMIN')")
    @Operation(summary = "Get platform KPI statistics (Admin)")
    public ResponseEntity<ApiResponse<AdminStatsResponse>> getStats() {
        return ResponseEntity.ok(ApiResponse.success("Stats fetched", adminService.getStats()));
    }

    @GetMapping("/reports")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    @Operation(summary = "Get corporate operations and outstanding balance report")
    public ResponseEntity<ApiResponse<AdminReportResponse>> getReport() {
        return ResponseEntity.ok(ApiResponse.success("Report fetched", adminService.getReport()));
    }
}
