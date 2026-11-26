package com.insureease.service;

import com.insureease.dto.request.EnrollPolicyRequest;
import com.insureease.dto.request.ReviewPolicyRequest;
import com.insureease.dto.response.PolicyResponse;
import com.insureease.entity.Policy;
import com.insureease.entity.PolicyPlan;
import com.insureease.entity.User;
import com.insureease.enums.PolicyStatus;
import com.insureease.exception.BadRequestException;
import com.insureease.exception.ResourceNotFoundException;
import com.insureease.exception.UnauthorizedException;
import com.insureease.repository.PolicyPlanRepository;
import com.insureease.repository.PolicyRepository;
import com.insureease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PolicyService {

    private final PolicyRepository policyRepository;
    private final PolicyPlanRepository policyPlanRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public PolicyResponse enrollInPlan(EnrollPolicyRequest request) {
        User customer = getCurrentUser();
        PolicyPlan plan = policyPlanRepository.findById(request.getPlanId())
            .orElseThrow(() -> new ResourceNotFoundException("PolicyPlan", "id", request.getPlanId()));

        if (!Boolean.TRUE.equals(plan.getActive())) {
            throw new BadRequestException("This policy plan is no longer active");
        }

        String policyNumber = "POL-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Policy policy = Policy.builder()
            .policyNumber(policyNumber)
            .customer(customer)
            .plan(plan)
            .premiumAmount(plan.getBasePremium())
            .status(PolicyStatus.PENDING)
            .build();

        Policy saved = policyRepository.save(policy);

        notificationService.sendNotification(
            customer,
            "Policy Enrollment Submitted",
            "Your enrollment for " + plan.getName() + " (" + policyNumber + ") is pending admin approval.",
            "POLICY"
        );

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<PolicyResponse> getMyPolicies() {
        User customer = getCurrentUser();
        return policyRepository.findByCustomerId(customer.getId()).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PolicyResponse getPolicyById(Long id) {
        Policy policy = policyRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Policy", "id", id));
        return toResponse(policy);
    }

    @Transactional(readOnly = true)
    public List<PolicyResponse> getAllPolicies(PolicyStatus status) {
        List<Policy> policies = status != null
            ? policyRepository.findByStatus(status)
            : policyRepository.findAll();
        return policies.stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public PolicyResponse reviewPolicy(Long id, ReviewPolicyRequest request) {
        Policy policy = policyRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Policy", "id", id));

        if (request.getStatus() != PolicyStatus.ACTIVE && request.getStatus() != PolicyStatus.REJECTED) {
            throw new BadRequestException("Review status must be ACTIVE or REJECTED");
        }
        if (policy.getStatus() != PolicyStatus.PENDING) {
            throw new BadRequestException("Only pending policies can be reviewed");
        }

        policy.setStatus(request.getStatus());
        policy.setAdminRemarks(request.getAdminRemarks());

        if (request.getStatus() == PolicyStatus.ACTIVE) {
            LocalDate start = LocalDate.now();
            policy.setStartDate(start);
            policy.setEndDate(start.plusMonths(policy.getPlan().getTenureMonths()));
        }

        Policy saved = policyRepository.save(policy);

        String msg = request.getStatus() == PolicyStatus.ACTIVE
            ? "Your policy " + policy.getPolicyNumber() + " (" + policy.getPlan().getName() + ") has been approved and is now ACTIVE."
            : "Your policy " + policy.getPolicyNumber() + " was rejected. Remarks: " + (request.getAdminRemarks() != null ? request.getAdminRemarks() : "N/A");

        notificationService.sendNotification(
            policy.getCustomer(),
            "Policy " + request.getStatus().name(),
            msg,
            "POLICY"
        );

        return toResponse(saved);
    }

    @Transactional
    public PolicyResponse cancelMyPolicy(Long id) {
        User customer = getCurrentUser();
        Policy policy = policyRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Policy", "id", id));

        if (policy.getCustomer() == null || !policy.getCustomer().getId().equals(customer.getId())) {
            throw new UnauthorizedException("You can only cancel your own policies");
        }
        if (policy.getStatus() != PolicyStatus.PENDING) {
            throw new BadRequestException("Only PENDING policies can be cancelled");
        }

        policy.setStatus(PolicyStatus.CANCELLED);
        return toResponse(policyRepository.save(policy));
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    private PolicyResponse toResponse(Policy p) {
        return PolicyResponse.builder()
            .id(p.getId())
            .policyNumber(p.getPolicyNumber())
            .planId(p.getPlan().getId())
            .planName(p.getPlan().getName())
            .planCategory(p.getPlan().getCategory())
            .coverageAmount(p.getCoverageAmount() != null
                ? p.getCoverageAmount() : p.getPlan().getCoverageAmount())
            .tenureMonths(p.getPlan().getTenureMonths())
            .employeeCapacity(p.getEmployeeCapacity())
            .customerId(p.getCustomer() != null ? p.getCustomer().getId() : null)
            .customerName(p.getCustomer() != null
                ? p.getCustomer().getFirstName() + " " + p.getCustomer().getLastName() : null)
            .customerEmail(p.getCustomer() != null ? p.getCustomer().getEmail() : null)
            .corporateClientId(p.getCorporateClient() != null ? p.getCorporateClient().getId() : null)
            .corporateClientName(p.getCorporateClient() != null
                ? p.getCorporateClient().getCompanyName() : null)
            .startDate(p.getStartDate())
            .endDate(p.getEndDate())
            .premiumAmount(p.getPremiumAmount())
            .status(p.getStatus())
            .adminRemarks(p.getAdminRemarks())
            .createdAt(p.getCreatedAt())
            .build();
    }
}
