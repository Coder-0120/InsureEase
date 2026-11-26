package com.insureease.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReviewClaimDocumentRequest {
    @NotNull
    private Boolean verified;
}
