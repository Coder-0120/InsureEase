package com.insureease.service;

import com.insureease.dto.request.CreateInvoiceRequest;
import com.insureease.dto.request.RecordInvoicePaymentRequest;
import com.insureease.dto.response.InvoiceResponse;
import com.insureease.dto.response.PaymentResponse;
import com.insureease.dto.response.PolicyResponse;
import com.insureease.entity.*;
import com.insureease.enums.InvoiceStatus;
import com.insureease.enums.PaymentStatus;
import com.insureease.enums.PolicyStatus;
import com.insureease.enums.RoleName;
import com.insureease.exception.BadRequestException;
import com.insureease.exception.ResourceNotFoundException;
import com.insureease.exception.UnauthorizedException;
import com.insureease.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BillingService {

    private final InvoiceRepository invoiceRepository;
    private final PaymentRepository paymentRepository;
    private final PolicyRepository policyRepository;
    private final UserRepository userRepository;

    @Transactional
    public InvoiceResponse createInvoice(CreateInvoiceRequest request) {
        User actor = currentUser();
        Policy policy = policyRepository.findById(request.getPolicyId())
            .orElseThrow(() -> new ResourceNotFoundException("Policy", "id", request.getPolicyId()));
        if (policy.getCorporateClient() == null || policy.getStatus() != PolicyStatus.ACTIVE) {
            throw new BadRequestException("Invoices can only be generated for an active group policy");
        }
        if (request.getPeriodStart().isAfter(request.getPeriodEnd())) {
            throw new BadRequestException("Billing period start must be on or before its end");
        }
        if (invoiceRepository.existsByPolicyIdAndPeriodStartAndPeriodEnd(
                policy.getId(), request.getPeriodStart(), request.getPeriodEnd())) {
            throw new BadRequestException("An invoice already exists for this policy period");
        }
        Invoice invoice = Invoice.builder()
            .invoiceNumber("INV-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase())
            .policy(policy)
            .corporateClient(policy.getCorporateClient())
            .issuedBy(actor)
            .amount(request.getAmount())
            .dueDate(request.getDueDate())
            .periodStart(request.getPeriodStart())
            .periodEnd(request.getPeriodEnd())
            .status(InvoiceStatus.OUTSTANDING)
            .build();
        return toResponse(invoiceRepository.save(invoice));
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getInvoicesForCurrentClient() {
        User actor = currentUser();
        if (actor.getCorporateClient() == null || !hasRole(actor, RoleName.ROLE_CORPORATE_CLIENT)) {
            throw new UnauthorizedException("Only corporate client accounts can view company invoices");
        }
        return invoiceRepository.findByCorporateClientId(actor.getCorporateClient().getId())
            .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<InvoiceResponse> getAllInvoices() {
        return invoiceRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<PolicyResponse> getBillablePolicies() {
        return policyRepository.findAll().stream()
            .filter(policy -> policy.getCorporateClient() != null)
            .map(policy -> PolicyResponse.builder()
                .id(policy.getId())
                .policyNumber(policy.getPolicyNumber())
                .planId(policy.getPlan().getId())
                .planName(policy.getPlan().getName())
                .planCategory(policy.getPlan().getCategory())
                .coverageAmount(policy.getCoverageAmount() != null
                    ? policy.getCoverageAmount() : policy.getPlan().getCoverageAmount())
                .tenureMonths(policy.getPlan().getTenureMonths())
                .employeeCapacity(policy.getEmployeeCapacity())
                .corporateClientId(policy.getCorporateClient().getId())
                .corporateClientName(policy.getCorporateClient().getCompanyName())
                .startDate(policy.getStartDate())
                .endDate(policy.getEndDate())
                .premiumAmount(policy.getPremiumAmount())
                .status(policy.getStatus())
                .build())
            .toList();
    }

    @Transactional
    public PaymentResponse recordPayment(RecordInvoicePaymentRequest request) {
        User actor = currentUser();
        Invoice invoice = invoiceRepository.findByIdForUpdate(request.getInvoiceId())
            .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", request.getInvoiceId()));
        if (invoice.getStatus() == InvoiceStatus.VOID || invoice.getStatus() == InvoiceStatus.PAID) {
            throw new BadRequestException("This invoice is not payable");
        }
        BigDecimal paid = getAmountPaid(invoice);
        BigDecimal balance = invoice.getAmount().subtract(paid);
        if (request.getAmount().compareTo(balance) > 0) {
            throw new BadRequestException("Payment amount exceeds the invoice balance");
        }
        String reference = request.getTransactionRef();
        if (reference == null || reference.isBlank()) {
            reference = "RCPT-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
        }
        if (paymentRepository.existsByTransactionRef(reference)) {
            throw new BadRequestException("Transaction reference is already recorded");
        }
        Payment payment = Payment.builder()
            .policy(invoice.getPolicy())
            .invoice(invoice)
            .user(actor)
            .recordedBy(actor)
            .transactionRef(reference)
            .amount(request.getAmount())
            .paymentMode(request.getPaymentMode())
            .status(PaymentStatus.SUCCESS)
            .build();
        Payment saved = paymentRepository.save(payment);
        BigDecimal totalPaid = paid.add(request.getAmount());
        invoice.setStatus(totalPaid.compareTo(invoice.getAmount()) == 0
            ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID);
        invoiceRepository.save(invoice);
        return toPaymentResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getPaymentsForCurrentClient() {
        User actor = currentUser();
        if (actor.getCorporateClient() == null || !hasRole(actor, RoleName.ROLE_CORPORATE_CLIENT)) {
            throw new UnauthorizedException("Only corporate client accounts can view company payments");
        }
        return invoiceRepository.findByCorporateClientId(actor.getCorporateClient().getId()).stream()
            .flatMap(invoice -> paymentRepository.findByInvoiceId(invoice.getId()).stream())
            .map(this::toPaymentResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getAllInvoicePayments() {
        return paymentRepository.findAll().stream()
            .filter(payment -> payment.getInvoice() != null)
            .map(this::toPaymentResponse)
            .toList();
    }

    private BigDecimal getAmountPaid(Invoice invoice) {
        return paymentRepository.findByInvoiceId(invoice.getId()).stream()
            .filter(payment -> payment.getStatus() == PaymentStatus.SUCCESS)
            .map(Payment::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private InvoiceResponse toResponse(Invoice invoice) {
        BigDecimal paid = getAmountPaid(invoice);
        return InvoiceResponse.builder()
            .id(invoice.getId())
            .invoiceNumber(invoice.getInvoiceNumber())
            .policyId(invoice.getPolicy().getId())
            .policyNumber(invoice.getPolicy().getPolicyNumber())
            .companyName(invoice.getCorporateClient().getCompanyName())
            .amount(invoice.getAmount())
            .amountPaid(paid)
            .balanceDue(invoice.getAmount().subtract(paid))
            .dueDate(invoice.getDueDate())
            .periodStart(invoice.getPeriodStart())
            .periodEnd(invoice.getPeriodEnd())
            .status(invoice.getStatus())
            .build();
    }

    private PaymentResponse toPaymentResponse(Payment payment) {
        return PaymentResponse.builder()
            .id(payment.getId())
            .invoiceId(payment.getInvoice() != null ? payment.getInvoice().getId() : null)
            .policyId(payment.getPolicy().getId())
            .policyNumber(payment.getPolicy().getPolicyNumber())
            .planName(payment.getPolicy().getPlan().getName())
            .userId(payment.getUser() != null ? payment.getUser().getId() : null)
            .customerName(payment.getUser() != null
                ? payment.getUser().getFirstName() + " " + payment.getUser().getLastName() : null)
            .transactionRef(payment.getTransactionRef())
            .amount(payment.getAmount())
            .paymentMode(payment.getPaymentMode())
            .status(payment.getStatus())
            .createdAt(payment.getCreatedAt())
            .build();
    }

    private User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    private boolean hasRole(User user, RoleName roleName) {
        return user.getRoles().stream().anyMatch(role -> role.getName() == roleName);
    }
}
