package com.insureease.dto.request;

import com.insureease.enums.UserStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateEmployeeStatusRequest {
    @NotNull
    private UserStatus status;
}
