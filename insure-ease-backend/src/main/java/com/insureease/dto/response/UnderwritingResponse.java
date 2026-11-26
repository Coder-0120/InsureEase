package com.insureease.dto.response;

import com.insureease.enums.UnderwritingStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class UnderwritingResponse {
    private Long id;
    private String applicationNumber;
    private Long corporateClientId;
    private String companyName;
    private Long planId;
    private String planName;
    private Long policyId;
    private Integer employeeCount;
    private LocalDate requestedStartDate;
    private BigDecimal requestedCoverage;
    private UnderwritingStatus status;
    private String remarks;
    private String submittedBy;
    private String reviewedBy;
    private LocalDateTime createdAt;
}
