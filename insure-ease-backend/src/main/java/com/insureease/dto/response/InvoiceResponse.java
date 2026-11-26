package com.insureease.dto.response;

import com.insureease.enums.InvoiceStatus;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class InvoiceResponse {
    private Long id;
    private String invoiceNumber;
    private Long policyId;
    private String policyNumber;
    private String companyName;
    private BigDecimal amount;
    private BigDecimal amountPaid;
    private BigDecimal balanceDue;
    private LocalDate dueDate;
    private LocalDate periodStart;
    private LocalDate periodEnd;
    private InvoiceStatus status;
}
