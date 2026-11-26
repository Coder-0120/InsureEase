package com.insureease.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class CreateInvoiceRequest {
    @NotNull
    private Long policyId;
    @NotNull
    @DecimalMin("0.01")
    private BigDecimal amount;
    @NotNull
    @FutureOrPresent
    private LocalDate dueDate;
    @NotNull
    private LocalDate periodStart;
    @NotNull
    private LocalDate periodEnd;
}
