package com.insureease.dto.response;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AdminStatsResponse {
    private long totalUsers;
    private long activePlans;
    private long totalPolicies;
    private long pendingPolicies;
    private long activePolicies;
    private long totalClaims;
    private long pendingClaims;
    private BigDecimal totalRevenue;
}
