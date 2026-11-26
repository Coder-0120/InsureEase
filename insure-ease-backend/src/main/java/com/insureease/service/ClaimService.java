package com.insureease.service;

import com.insureease.dto.request.FileClaimRequest;
import com.insureease.dto.request.ReviewClaimRequest;
import com.insureease.dto.response.ClaimResponse;
import com.insureease.dto.request.SettleClaimRequest;
import com.insureease.entity.Claim;
import com.insureease.entity.EmployeeEnrollment;
import com.insureease.entity.Policy;
import com.insureease.entity.User;
import com.insureease.enums.ClaimStatus;
import com.insureease.enums.EnrollmentStatus;
import com.insureease.enums.PolicyStatus;
import com.insureease.exception.BadRequestException;
import com.insureease.exception.ResourceNotFoundException;
import com.insureease.exception.UnauthorizedException;
import com.insureease.repository.ClaimRepository;
import com.insureease.repository.ClaimDocumentRepository;
import com.insureease.repository.EmployeeEnrollmentRepository;
import com.insureease.repository.PolicyRepository;
import com.insureease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final ClaimDocumentRepository claimDocumentRepository;
    private final EmployeeEnrollmentRepository enrollmentRepository;
    private final PolicyRepository policyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public ClaimResponse fileClaim(FileClaimRequest request) {
        User actor = getCurrentUser();
        User claimant = actor;
        if (hasRole(actor, com.insureease.enums.RoleName.ROLE_CORPORATE_CLIENT)) {
            if (request.getClaimantEmployeeId() == null || actor.getCorporateClient() == null) {
                throw new BadRequestException("Select an employee to submit a company claim");
            }
            claimant = userRepository.findById(request.getClaimantEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException(
                    "User", "id", request.getClaimantEmployeeId()));
            if (claimant.getCorporateClient() == null
                    || !claimant.getCorporateClient().getId().equals(actor.getCorporateClient().getId())
                    || !hasRole(claimant, com.insureease.enums.RoleName.ROLE_EMPLOYEE)
                    || claimant.getStatus() != com.insureease.enums.UserStatus.ACTIVE) {
                throw new UnauthorizedException("Claims can only be submitted for active employees of your company");
            }
        } else if (request.getClaimantEmployeeId() != null) {
            throw new UnauthorizedException("Only corporate client accounts can file for an employee");
        }
        Policy policy = policyRepository.findById(request.getPolicyId())
            .orElseThrow(() -> new ResourceNotFoundException("Policy", "id", request.getPolicyId()));
        if (hasRole(actor, com.insureease.enums.RoleName.ROLE_CORPORATE_CLIENT)
                && (actor.getCorporateClient() == null
                    || policy.getCorporateClient() == null
                    || !policy.getCorporateClient().getId().equals(actor.getCorporateClient().getId()))) {
            throw new UnauthorizedException("The selected policy does not belong to your company");
        }
        if (hasRole(actor, com.insureease.enums.RoleName.ROLE_CORPORATE_CLIENT)
                && actor.getCorporateClient().getStatus() != com.insureease.enums.CorporateStatus.ACTIVE) {
            throw new BadRequestException("The corporate client account is inactive");
        }

        BigDecimal coverageLimit;
        if (policy.getCustomer() != null && policy.getCustomer().getId().equals(claimant.getId())) {
            coverageLimit = policy.getPlan().getCoverageAmount();
        } else {
            EmployeeEnrollment enrollment = enrollmentRepository
                .findByPolicyIdAndEmployeeId(policy.getId(), claimant.getId())
                .filter(e -> e.getStatus() == EnrollmentStatus.ACTIVE)
                .orElseThrow(() -> new UnauthorizedException("You can only claim against your own active coverage"));
            coverageLimit = enrollment.getCoverageAmount();
            if (enrollment.getEffectiveDate().isAfter(request.getIncidentDate())) {
                throw new BadRequestException("The incident predates the employee's coverage");
            }
        }
        if (policy.getStatus() != PolicyStatus.ACTIVE) {
            throw new BadRequestException("Claims can only be filed for ACTIVE policies");
        }
        if ((policy.getStartDate() != null && request.getIncidentDate().isBefore(policy.getStartDate()))
                || (policy.getEndDate() != null && request.getIncidentDate().isAfter(policy.getEndDate()))) {
            throw new BadRequestException("The incident date is outside the policy term");
        }
        if (request.getClaimAmount().compareTo(coverageLimit) > 0) {
            throw new BadRequestException("Claim amount cannot exceed policy coverage amount");
        }

        String claimNumber = "CLM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Claim claim = Claim.builder()
            .claimNumber(claimNumber)
            .policy(policy)
            .claimant(claimant)
            .submittedBy(actor)
            .description(request.getDescription())
            .claimAmount(request.getClaimAmount())
            .incidentDate(request.getIncidentDate())
            .status(ClaimStatus.FILED)
            .build();

        Claim saved = claimRepository.save(claim);

        notificationService.sendNotification(
            claimant,
            "Claim Filed",
            "Claim " + claimNumber + " for policy " + policy.getPolicyNumber() + " has been submitted.",
            "CLAIM"
        );

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getMyClaims() {
        User claimant = getCurrentUser();
        return claimRepository.findByClaimantId(claimant.getId()).stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getCompanyClaims() {
        User actor = getCurrentUser();
        if (!hasRole(actor, com.insureease.enums.RoleName.ROLE_CORPORATE_CLIENT)
                || actor.getCorporateClient() == null) {
            throw new UnauthorizedException("Only corporate client users can view company claims");
        }
        return claimRepository.findByPolicyCorporateClientId(actor.getCorporateClient().getId())
            .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ClaimResponse> getAllClaims(ClaimStatus status) {
        List<Claim> claims = status != null
            ? claimRepository.findByStatus(status)
            : claimRepository.findAll();
        return claims.stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public ClaimResponse reviewClaim(Long id, ReviewClaimRequest request) {
        User reviewer = getCurrentUser();
        Claim claim = claimRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Claim", "id", id));

        if (claim.getStatus() != ClaimStatus.FILED && claim.getStatus() != ClaimStatus.UNDER_REVIEW) {
            throw new BadRequestException("Only filed or in-review claims can be reviewed");
        }
        if (request.getStatus() != ClaimStatus.UNDER_REVIEW
                && request.getStatus() != ClaimStatus.APPROVED
                && request.getStatus() != ClaimStatus.REJECTED) {
            throw new BadRequestException("Claim review status must be UNDER_REVIEW, APPROVED, or REJECTED");
        }
        if (request.getStatus() == ClaimStatus.APPROVED) {
            List<com.insureease.entity.ClaimDocument> documents = claimDocumentRepository.findByClaimId(id);
            if (documents.isEmpty() || documents.stream().anyMatch(d -> !Boolean.TRUE.equals(d.getVerified()))) {
                throw new BadRequestException("All claim documents must be uploaded and verified before approval");
            }
        }
        claim.setStatus(request.getStatus());
        claim.setAdminRemarks(request.getAdminRemarks());
        claim.setReviewedBy(reviewer);

        Claim saved = claimRepository.save(claim);

        notificationService.sendNotification(
            claim.getClaimant(),
            "Claim " + request.getStatus().name(),
            "Your claim " + claim.getClaimNumber() + " status is now " + request.getStatus().name() + ".",
            "CLAIM"
        );

        return toResponse(saved);
    }

    @Transactional
    public ClaimResponse settleClaim(Long id, SettleClaimRequest request) {
        Claim claim = claimRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Claim", "id", id));
        if (claim.getStatus() != ClaimStatus.APPROVED) {
            throw new BadRequestException("Only approved claims can be settled");
        }
        if (request.getSettlementAmount().compareTo(claim.getClaimAmount()) > 0) {
            throw new BadRequestException("Settlement cannot exceed the approved claim amount");
        }
        claim.setSettlementAmount(request.getSettlementAmount());
        claim.setSettlementDate(LocalDate.now());
        claim.setAdminRemarks(request.getRemarks());
        claim.setReviewedBy(getCurrentUser());
        claim.setStatus(ClaimStatus.SETTLED);
        Claim saved = claimRepository.save(claim);
        notificationService.sendNotification(
            claim.getClaimant(),
            "Claim Settled",
            "Claim " + claim.getClaimNumber() + " has been settled for INR " + request.getSettlementAmount() + ".",
            "CLAIM"
        );
        return toResponse(saved);
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    private ClaimResponse toResponse(Claim c) {
        return ClaimResponse.builder()
            .id(c.getId())
            .claimNumber(c.getClaimNumber())
            .policyId(c.getPolicy().getId())
            .policyNumber(c.getPolicy().getPolicyNumber())
            .planName(c.getPolicy().getPlan().getName())
            .claimantId(c.getClaimant().getId())
            .claimantName(c.getClaimant().getFirstName() + " " + c.getClaimant().getLastName())
            .claimantEmail(c.getClaimant().getEmail())
            .submittedByName(c.getSubmittedBy() != null
                ? c.getSubmittedBy().getFirstName() + " " + c.getSubmittedBy().getLastName()
                : c.getClaimant().getFirstName() + " " + c.getClaimant().getLastName())
            .description(c.getDescription())
            .claimAmount(c.getClaimAmount())
            .incidentDate(c.getIncidentDate())
            .status(c.getStatus())
            .adminRemarks(c.getAdminRemarks())
            .settlementAmount(c.getSettlementAmount())
            .settlementDate(c.getSettlementDate())
            .reviewedByName(c.getReviewedBy() != null
                ? c.getReviewedBy().getFirstName() + " " + c.getReviewedBy().getLastName()
                : null)
            .createdAt(c.getCreatedAt())
            .build();
    }

    private boolean hasRole(User user, com.insureease.enums.RoleName roleName) {
        return user.getRoles().stream().anyMatch(role -> role.getName() == roleName);
    }
}
