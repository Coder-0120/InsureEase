package com.insureease.service;

import com.insureease.dto.request.ReviewClaimRequest;
import com.insureease.entity.Claim;
import com.insureease.entity.User;
import com.insureease.enums.ClaimStatus;
import com.insureease.exception.BadRequestException;
import com.insureease.repository.ClaimDocumentRepository;
import com.insureease.repository.ClaimRepository;
import com.insureease.repository.EmployeeEnrollmentRepository;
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

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ClaimServiceTest {

    @Mock private ClaimRepository claimRepository;
    @Mock private ClaimDocumentRepository claimDocumentRepository;
    @Mock private EmployeeEnrollmentRepository enrollmentRepository;
    @Mock private PolicyRepository policyRepository;
    @Mock private UserRepository userRepository;
    @Mock private NotificationService notificationService;
    @InjectMocks private ClaimService claimService;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void claimCannotBeApprovedBeforeDocumentsAreVerified() {
        User reviewer = User.builder().id(2L).email("claims@example.com").build();
        Claim claim = Claim.builder().id(6L).status(ClaimStatus.FILED).build();
        when(userRepository.findByEmail("claims@example.com")).thenReturn(Optional.of(reviewer));
        when(claimRepository.findById(6L)).thenReturn(Optional.of(claim));
        when(claimDocumentRepository.findByClaimId(6L)).thenReturn(List.of());
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken("claims@example.com", "token"));
        ReviewClaimRequest request = new ReviewClaimRequest();
        request.setStatus(ClaimStatus.APPROVED);

        assertThrows(BadRequestException.class, () -> claimService.reviewClaim(6L, request));
        verify(claimRepository, never()).save(any(Claim.class));
        verifyNoInteractions(notificationService);
    }
}
