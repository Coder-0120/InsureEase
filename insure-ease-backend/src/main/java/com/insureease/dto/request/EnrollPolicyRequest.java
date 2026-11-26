package com.insureease.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class EnrollPolicyRequest {

    @NotNull(message = "Policy plan ID is required")
    private Long planId;
}
