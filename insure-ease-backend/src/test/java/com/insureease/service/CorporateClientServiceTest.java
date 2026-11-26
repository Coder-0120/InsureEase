package com.insureease.service;

import com.insureease.entity.CorporateClient;
import com.insureease.entity.Role;
import com.insureease.entity.User;
import com.insureease.enums.RoleName;
import com.insureease.exception.UnauthorizedException;
import com.insureease.repository.*;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CorporateClientServiceTest {

    @Mock private CorporateClientRepository corporateClientRepository;
    @Mock private UserRepository userRepository;
    @Mock private RoleRepository roleRepository;
    @Mock private PolicyPlanRepository policyPlanRepository;
    @Mock private PolicyRepository policyRepository;
    @Mock private EmployeeEnrollmentRepository enrollmentRepository;
    @Mock private UnderwritingApplicationRepository underwritingRepository;
    @Mock private PolicyRenewalRepository renewalRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @InjectMocks private CorporateClientService service;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void corporateUserCannotReadAnotherCompaniesProfile() {
        CorporateClient ownCompany = CorporateClient.builder().id(10L).build();
        CorporateClient otherCompany = CorporateClient.builder().id(20L).build();
        User user = User.builder()
            .email("client@example.com")
            .corporateClient(ownCompany)
            .roles(Set.of(Role.builder().name(RoleName.ROLE_CORPORATE_CLIENT).build()))
            .build();
        when(corporateClientRepository.findById(20L)).thenReturn(Optional.of(otherCompany));
        when(userRepository.findByEmail("client@example.com")).thenReturn(Optional.of(user));
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken("client@example.com", "token"));

        assertThrows(UnauthorizedException.class, () -> service.getCorporateClient(20L));
    }
}
