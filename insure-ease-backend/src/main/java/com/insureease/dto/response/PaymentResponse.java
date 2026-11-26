package com.insureease.dto.response;

import com.insureease.enums.PaymentStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class PaymentResponse {
    private Long id;
    private Long policyId;
    private Long invoiceId;
    private String policyNumber;
    private String planName;
    private Long userId;
    private String customerName;
    private String transactionRef;
    private BigDecimal amount;
    private String paymentMode;
    private PaymentStatus status;
    private LocalDateTime createdAt;
}
