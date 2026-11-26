package com.insureease.dto.response;

import com.insureease.enums.RenewalStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class RenewalResponse {
    private Long id;
    private Long policyId;
    private String policyNumber;
    private BigDecimal proposedPremium;
    private LocalDate proposedStartDate;
    private RenewalStatus status;
    private String remarks;
}
