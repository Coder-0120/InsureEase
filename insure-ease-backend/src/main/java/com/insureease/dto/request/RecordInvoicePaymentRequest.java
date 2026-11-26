package com.insureease.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class RecordInvoicePaymentRequest {
    @NotNull
    private Long invoiceId;
    @NotNull
    @DecimalMin("0.01")
    private BigDecimal amount;
    @NotBlank
    @Size(max = 50)
    private String paymentMode;
    @Size(max = 100)
    private String transactionRef;
}
