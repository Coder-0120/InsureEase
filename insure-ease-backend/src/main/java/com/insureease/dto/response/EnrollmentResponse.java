package com.insureease.dto.response;

import com.insureease.enums.EnrollmentStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class EnrollmentResponse {
    private Long id;
    private Long policyId;
    private String policyNumber;
    private String planName;
    private LocalDate policyStartDate;
    private LocalDate policyEndDate;
    private String policyStatus;
    private Long employeeId;
    private String employeeName;
    private String employeeEmail;
    private BigDecimal coverageAmount;
    private BigDecimal premiumAmount;
    private LocalDate effectiveDate;
    private EnrollmentStatus status;
}
