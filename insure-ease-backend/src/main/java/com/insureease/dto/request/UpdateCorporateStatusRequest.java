package com.insureease.dto.request;

import com.insureease.enums.CorporateStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateCorporateStatusRequest {
    @NotNull
    private CorporateStatus status;
}
