package com.insureease.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ClaimDocumentResponse {
    private Long id;
    private Long claimId;
    private String fileName;
    private String contentType;
    private Boolean verified;
    private String verifiedBy;
    private LocalDateTime verifiedAt;
}
