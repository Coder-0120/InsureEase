package com.insureease.controller;

import com.insureease.dto.request.FileClaimRequest;
import com.insureease.dto.request.ReviewClaimRequest;
import com.insureease.dto.request.ReviewClaimDocumentRequest;
import com.insureease.dto.request.SettleClaimRequest;
import com.insureease.dto.response.ApiResponse;
import com.insureease.dto.response.ClaimResponse;
import com.insureease.dto.response.ClaimDocumentResponse;
import com.insureease.enums.ClaimStatus;
import com.insureease.entity.ClaimDocument;
import com.insureease.service.ClaimDocumentService;
import com.insureease.service.ClaimService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ContentDisposition;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/claims")
@RequiredArgsConstructor
@Tag(name = "Claims", description = "Insurance claim filing and review")
public class ClaimController {

    private final ClaimService claimService;
    private final ClaimDocumentService claimDocumentService;

    @PostMapping
    @Operation(summary = "File a new insurance claim on an active policy")
    public ResponseEntity<ApiResponse<ClaimResponse>> fileClaim(@Valid @RequestBody FileClaimRequest request) {
        ClaimResponse response = claimService.fileClaim(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Claim filed successfully", response));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current user's claims")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getMyClaims() {
        return ResponseEntity.ok(ApiResponse.success("Claims fetched", claimService.getMyClaims()));
    }

    @GetMapping("/company")
    @PreAuthorize("hasRole('CORPORATE_CLIENT')")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getCompanyClaims() {
        return ResponseEntity.ok(ApiResponse.success("Company claims fetched", claimService.getCompanyClaims()));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CLAIMS_OFFICER')")
    @Operation(summary = "Get all claims (Claims Officer/Admin)")
    public ResponseEntity<ApiResponse<List<ClaimResponse>>> getAllClaims(
            @RequestParam(required = false) ClaimStatus status) {
        return ResponseEntity.ok(ApiResponse.success("All claims fetched", claimService.getAllClaims(status)));
    }

    @PutMapping("/{id}/review")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CLAIMS_OFFICER')")
    @Operation(summary = "Review/update a claim status")
    public ResponseEntity<ApiResponse<ClaimResponse>> reviewClaim(
            @PathVariable Long id,
            @Valid @RequestBody ReviewClaimRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Claim reviewed", claimService.reviewClaim(id, request)));
    }

    @PutMapping("/{id}/settlement")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CLAIMS_OFFICER')")
    public ResponseEntity<ApiResponse<ClaimResponse>> settleClaim(
            @PathVariable Long id, @Valid @RequestBody SettleClaimRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Claim settled", claimService.settleClaim(id, request)));
    }

    @PostMapping(value = "/{id}/documents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ClaimDocumentResponse>> uploadDocument(
            @PathVariable Long id, @RequestPart("file") MultipartFile file) throws java.io.IOException {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Claim document uploaded", claimDocumentService.upload(id, file)));
    }

    @GetMapping("/{id}/documents")
    public ResponseEntity<ApiResponse<List<ClaimDocumentResponse>>> getDocuments(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success("Claim documents fetched",
            claimDocumentService.getDocuments(id)));
    }

    @GetMapping("/{id}/documents/{documentId}")
    public ResponseEntity<byte[]> downloadDocument(
            @PathVariable Long id, @PathVariable Long documentId) {
        ClaimDocument document = claimDocumentService.getDocument(id, documentId);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(document.getContentType()))
            .header(HttpHeaders.CONTENT_DISPOSITION,
                ContentDisposition.attachment().filename(document.getFileName()).build().toString())
            .body(document.getContent());
    }

    @PutMapping("/{id}/documents/{documentId}/verification")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN','CLAIMS_OFFICER')")
    public ResponseEntity<ApiResponse<ClaimDocumentResponse>> verifyDocument(
            @PathVariable Long id, @PathVariable Long documentId,
            @Valid @RequestBody ReviewClaimDocumentRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Claim document verification updated",
            claimDocumentService.verifyDocument(id, documentId, request.getVerified())));
    }
}
