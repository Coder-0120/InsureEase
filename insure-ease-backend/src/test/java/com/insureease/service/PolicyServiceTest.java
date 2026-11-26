package com.insureease.service;

import com.insureease.dto.request.EnrollPolicyRequest;
import com.insureease.dto.response.PolicyResponse;
import com.insureease.entity.Policy;
import com.insureease.entity.PolicyPlan;
import com.insureease.entity.User;
import com.insureease.enums.PolicyCategory;
import com.insureease.enums.PolicyStatus;
import com.insureease.repository.PolicyPlanRepository;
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
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PolicyServiceTest {

    @Mock private PolicyRepository policyRepository;
    @Mock private PolicyPlanRepository policyPlanRepository;
    @Mock private UserRepository userRepository;
    @Mock private NotificationService notificationService;
    @InjectMocks private PolicyService policyService;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void enrollmentCreatesPendingPolicyForAuthenticatedCustomer() {
        User customer = User.builder().id(12L).email("customer@example.com")
            .firstName("Test").lastName("Customer").build();
        PolicyPlan plan = PolicyPlan.builder().id(4L).name("Health Cover")
            .category(PolicyCategory.HEALTH).coverageAmount(new BigDecimal("100000.00"))
            .basePremium(new BigDecimal("1200.00")).tenureMonths(12).active(true).build();
        when(userRepository.findByEmail(customer.getEmail())).thenReturn(Optional.of(customer));
        when(policyPlanRepository.findById(plan.getId())).thenReturn(Optional.of(plan));
        when(policyRepository.save(any(Policy.class))).thenAnswer(invocation -> invocation.getArgument(0));
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken(customer.getEmail(), "token"));

        PolicyResponse response = policyService.enrollInPlan(new EnrollPolicyRequest(plan.getId()));

        assertEquals(PolicyStatus.PENDING, response.getStatus());
        assertEquals(plan.getId(), response.getPlanId());
        assertEquals(plan.getBasePremium(), response.getPremiumAmount());
        verify(policyRepository).save(any(Policy.class));
        verify(notificationService).sendNotification(
            customer,
            "Policy Enrollment Submitted",
            "Your enrollment for Health Cover (" + response.getPolicyNumber() + ") is pending admin approval.",
            "POLICY"
        );
    }
}
