package com.insureease.dto.response;

import com.insureease.enums.ClaimStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ClaimResponse {
    private Long id;
    private String claimNumber;
    private Long policyId;
    private String policyNumber;
    private String planName;
    private Long claimantId;
    private String claimantName;
    private String claimantEmail;
    private String submittedByName;
    private String description;
    private BigDecimal claimAmount;
    private LocalDate incidentDate;
    private ClaimStatus status;
    private String adminRemarks;
    private BigDecimal settlementAmount;
    private LocalDate settlementDate;
    private String reviewedByName;
    private LocalDateTime createdAt;
}
