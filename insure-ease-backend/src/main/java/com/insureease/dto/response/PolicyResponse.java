package com.insureease.dto.response;

import com.insureease.enums.PolicyCategory;
import com.insureease.enums.PolicyStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PolicyResponse {
    private Long id;
    private String policyNumber;
    private Long planId;
    private String planName;
    private PolicyCategory planCategory;
    private BigDecimal coverageAmount;
    private Integer tenureMonths;
    private Integer employeeCapacity;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private Long corporateClientId;
    private String corporateClientName;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal premiumAmount;
    private PolicyStatus status;
    private String adminRemarks;
    private LocalDateTime createdAt;
}
