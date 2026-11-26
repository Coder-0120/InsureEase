package com.insureease.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class SettleClaimRequest {
    @NotNull
    @DecimalMin("0.01")
    private BigDecimal settlementAmount;
    @Size(max = 4000)
    private String remarks;
}
