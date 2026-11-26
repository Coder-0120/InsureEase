package com.insureease.dto.request;

import com.insureease.enums.PolicyStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ReviewPolicyRequest {

    @NotNull(message = "Status is required")
    private PolicyStatus status;

    private String adminRemarks;
}
