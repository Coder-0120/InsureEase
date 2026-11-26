package com.insureease.dto.request;

import com.insureease.enums.RenewalStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReviewRenewalRequest {
    @NotNull
    private RenewalStatus status;
    @Size(max = 4000)
    private String remarks;
}
