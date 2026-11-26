package com.insureease.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class AdminReportResponse {
    private long corporateClients;
    private long employees;
    private long pendingUnderwritingApplications;
    private long pendingRenewals;
    private long openClaims;
    private long outstandingInvoices;
    private BigDecimal outstandingBalance;
}
