package com.insureease.service;

import com.insureease.dto.request.RecordInvoicePaymentRequest;
import com.insureease.entity.Invoice;
import com.insureease.entity.Payment;
import com.insureease.entity.User;
import com.insureease.enums.InvoiceStatus;
import com.insureease.enums.PaymentStatus;
import com.insureease.exception.BadRequestException;
import com.insureease.repository.InvoiceRepository;
import com.insureease.repository.PaymentRepository;
import com.insureease.repository.PolicyRepository;
import com.insureease.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class BillingServiceTest {

    @Mock private InvoiceRepository invoiceRepository;
    @Mock private PaymentRepository paymentRepository;
    @Mock private PolicyRepository policyRepository;
    @Mock private UserRepository userRepository;
    @InjectMocks private BillingService billingService;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void rejectsPaymentThatExceedsInvoiceBalance() {
        Invoice invoice = Invoice.builder()
            .id(17L)
            .amount(new BigDecimal("100.00"))
            .status(InvoiceStatus.PARTIALLY_PAID)
            .build();
        Payment priorPayment = Payment.builder()
            .amount(new BigDecimal("60.00"))
            .status(PaymentStatus.SUCCESS)
            .build();
        User financeOfficer = User.builder().id(8L).email("finance@example.com").build();
        when(userRepository.findByEmail("finance@example.com")).thenReturn(Optional.of(financeOfficer));
        when(invoiceRepository.findByIdForUpdate(17L)).thenReturn(Optional.of(invoice));
        when(paymentRepository.findByInvoiceId(17L)).thenReturn(List.of(priorPayment));
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken("finance@example.com", "token"));
        RecordInvoicePaymentRequest request = new RecordInvoicePaymentRequest();
        request.setInvoiceId(17L);
        request.setAmount(new BigDecimal("40.01"));
        request.setPaymentMode("Bank transfer");

        assertThrows(BadRequestException.class, () -> billingService.recordPayment(request));
        verify(paymentRepository, never()).save(any(Payment.class));
        verify(invoiceRepository, never()).save(any(Invoice.class));
    }
}
