package com.insureease.controller;

import com.insureease.dto.response.ApiResponse;
import com.insureease.dto.response.EnrollmentResponse;
import com.insureease.service.CorporateClientService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
public class EnrollmentController {

    private final CorporateClientService service;

    @GetMapping("/my")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<ApiResponse<List<EnrollmentResponse>>> getMyCoverage() {
        return ResponseEntity.ok(ApiResponse.success("Employee coverage fetched",
            service.getEmployeeEnrollments()));
    }
}
