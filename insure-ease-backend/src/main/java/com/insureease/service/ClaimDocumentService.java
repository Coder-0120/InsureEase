package com.insureease.service;

import com.insureease.dto.response.ClaimDocumentResponse;
import com.insureease.entity.Claim;
import com.insureease.entity.ClaimDocument;
import com.insureease.entity.User;
import com.insureease.enums.RoleName;
import com.insureease.exception.BadRequestException;
import com.insureease.exception.ResourceNotFoundException;
import com.insureease.exception.UnauthorizedException;
import com.insureease.repository.ClaimDocumentRepository;
import com.insureease.repository.ClaimRepository;
import com.insureease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ClaimDocumentService {

    private static final long MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;
    private static final List<String> ALLOWED_TYPES = List.of(
        "application/pdf", "image/jpeg", "image/png"
    );

    private final ClaimDocumentRepository documentRepository;
    private final ClaimRepository claimRepository;
    private final UserRepository userRepository;

    @Transactional
    public ClaimDocumentResponse upload(Long claimId, MultipartFile file) throws IOException {
        Claim claim = getClaim(claimId);
        User actor = currentUser();
        requireClaimAccess(actor, claim);
        boolean companySubmitter = claim.getPolicy().getCorporateClient() != null
            && claim.getSubmittedBy() != null
            && claim.getSubmittedBy().getId().equals(actor.getId())
            && hasRole(actor, RoleName.ROLE_CORPORATE_CLIENT);
        if (!claim.getClaimant().getId().equals(actor.getId()) && !companySubmitter) {
            throw new UnauthorizedException("Only the claimant can upload claim documents");
        }
        if (file.isEmpty() || file.getSize() > MAX_DOCUMENT_SIZE) {
            throw new BadRequestException("Document must be non-empty and no larger than 10 MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_TYPES.contains(contentType.toLowerCase())) {
            throw new BadRequestException("Only PDF, JPEG, and PNG documents are accepted");
        }
        String fileName = StringUtils.cleanPath(file.getOriginalFilename() == null
            ? "claim-document" : file.getOriginalFilename());
        if (fileName.contains("..")) {
            throw new BadRequestException("Invalid document filename");
        }
        ClaimDocument document = ClaimDocument.builder()
            .claim(claim)
            .fileName(fileName)
            .contentType(contentType)
            .content(file.getBytes())
            .verified(false)
            .build();
        return toResponse(documentRepository.save(document));
    }

    @Transactional(readOnly = true)
    public List<ClaimDocumentResponse> getDocuments(Long claimId) {
        Claim claim = getClaim(claimId);
        requireClaimAccess(currentUser(), claim);
        return documentRepository.findByClaimId(claimId).stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ClaimDocument getDocument(Long claimId, Long documentId) {
        Claim claim = getClaim(claimId);
        requireClaimAccess(currentUser(), claim);
        return documentRepository.findByIdAndClaimId(documentId, claimId)
            .orElseThrow(() -> new ResourceNotFoundException("ClaimDocument", "id", documentId));
    }

    @Transactional
    public ClaimDocumentResponse verifyDocument(Long claimId, Long documentId, boolean verified) {
        User reviewer = currentUser();
        if (!hasRole(reviewer, RoleName.ROLE_ADMIN)
                && !hasRole(reviewer, RoleName.ROLE_SUPER_ADMIN)
                && !hasRole(reviewer, RoleName.ROLE_CLAIMS_OFFICER)) {
            throw new UnauthorizedException("Only claims officers can verify claim documents");
        }
        Claim claim = getClaim(claimId);
        ClaimDocument document = documentRepository.findByIdAndClaimId(documentId, claimId)
            .orElseThrow(() -> new ResourceNotFoundException("ClaimDocument", "id", documentId));
        if (claim.getStatus() == com.insureease.enums.ClaimStatus.SETTLED
                || claim.getStatus() == com.insureease.enums.ClaimStatus.REJECTED) {
            throw new BadRequestException("Documents cannot be changed after a claim is closed");
        }
        document.setVerified(verified);
        document.setVerifiedBy(verified ? reviewer : null);
        document.setVerifiedAt(verified ? LocalDateTime.now() : null);
        return toResponse(documentRepository.save(document));
    }

    private Claim getClaim(Long id) {
        return claimRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Claim", "id", id));
    }

    private void requireClaimAccess(User actor, Claim claim) {
        if (hasRole(actor, RoleName.ROLE_ADMIN) || hasRole(actor, RoleName.ROLE_SUPER_ADMIN)
                || hasRole(actor, RoleName.ROLE_CLAIMS_OFFICER)
                || claim.getClaimant().getId().equals(actor.getId())) {
            return;
        }
        if (actor.getCorporateClient() != null
                && claim.getPolicy().getCorporateClient() != null
                && actor.getCorporateClient().getId().equals(claim.getPolicy().getCorporateClient().getId())
                && hasRole(actor, RoleName.ROLE_CORPORATE_CLIENT)) {
            return;
        }
        throw new UnauthorizedException("You cannot access these claim documents");
    }

    private User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    private boolean hasRole(User user, RoleName name) {
        return user.getRoles().stream().anyMatch(role -> role.getName() == name);
    }

    private ClaimDocumentResponse toResponse(ClaimDocument document) {
        return ClaimDocumentResponse.builder()
            .id(document.getId())
            .claimId(document.getClaim().getId())
            .fileName(document.getFileName())
            .contentType(document.getContentType())
            .verified(document.getVerified())
            .verifiedBy(document.getVerifiedBy() != null ? document.getVerifiedBy().getEmail() : null)
            .verifiedAt(document.getVerifiedAt())
            .build();
    }
}
