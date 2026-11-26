package com.insureease.service;

import com.insureease.dto.request.PaymentRequest;
import com.insureease.dto.response.PaymentResponse;
import com.insureease.entity.Payment;
import com.insureease.entity.Policy;
import com.insureease.entity.User;
import com.insureease.enums.PaymentStatus;
import com.insureease.enums.PolicyStatus;
import com.insureease.exception.BadRequestException;
import com.insureease.exception.ResourceNotFoundException;
import com.insureease.exception.UnauthorizedException;
import com.insureease.repository.PaymentRepository;
import com.insureease.repository.PolicyRepository;
import com.insureease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PolicyRepository policyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public PaymentResponse payPremium(PaymentRequest request) {
        User customer = getCurrentUser();
        Policy policy = policyRepository.findById(request.getPolicyId())
            .orElseThrow(() -> new ResourceNotFoundException("Policy", "id", request.getPolicyId()));

        if (policy.getCustomer() == null || !policy.getCustomer().getId().equals(customer.getId())) {
            throw new UnauthorizedException("You can only pay premiums for your own policies");
        }
        if (policy.getStatus() == PolicyStatus.REJECTED || policy.getStatus() == PolicyStatus.CANCELLED) {
            throw new BadRequestException("Cannot pay premium for a " + policy.getStatus() + " policy");
        }

        String txnRef = "TXN-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase();

        Payment payment = Payment.builder()
            .policy(policy)
            .user(customer)
            .transactionRef(txnRef)
            .amount(policy.getPremiumAmount())
            .paymentMode(request.getPaymentMode())
            .status(PaymentStatus.SUCCESS)
            .build();

        Payment saved = paymentRepository.save(payment);

        notificationService.sendNotification(
            customer,
            "Premium Payment Successful",
            "Payment of INR " + policy.getPremiumAmount() + " for policy " + policy.getPolicyNumber() + " succeeded (" + txnRef + ").",
            "PAYMENT"
        );

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getMyPayments() {
        User customer = getCurrentUser();
        return paymentRepository.findByUserId(customer.getId()).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getAllPayments() {
        return paymentRepository.findAll().stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    private PaymentResponse toResponse(Payment p) {
        return PaymentResponse.builder()
            .id(p.getId())
            .policyId(p.getPolicy().getId())
            .policyNumber(p.getPolicy().getPolicyNumber())
            .planName(p.getPolicy().getPlan().getName())
            .userId(p.getUser().getId())
            .customerName(p.getUser().getFirstName() + " " + p.getUser().getLastName())
            .transactionRef(p.getTransactionRef())
            .amount(p.getAmount())
            .paymentMode(p.getPaymentMode())
            .status(p.getStatus())
            .createdAt(p.getCreatedAt())
            .build();
    }
}
