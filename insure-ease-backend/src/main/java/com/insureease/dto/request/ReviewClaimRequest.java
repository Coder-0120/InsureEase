package com.insureease.dto.request;

import com.insureease.enums.ClaimStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ReviewClaimRequest {

    @NotNull(message = "Claim status is required")
    private ClaimStatus status;

    private String adminRemarks;
}
