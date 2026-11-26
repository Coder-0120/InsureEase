package com.insureease.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class UnderwritingRequest {
    @NotNull
    private Long planId;
    @NotNull
    @Min(1)
    private Integer employeeCount;
    @NotNull
    @FutureOrPresent
    private LocalDate requestedStartDate;
    @NotNull
    @DecimalMin("1.00")
    private BigDecimal requestedCoverage;
}
