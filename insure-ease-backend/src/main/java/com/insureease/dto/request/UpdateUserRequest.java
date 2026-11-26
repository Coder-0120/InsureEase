package com.insureease.dto.request;

import com.insureease.enums.RoleName;
import com.insureease.enums.UserStatus;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.Set;

@Getter
@Setter
public class UpdateUserRequest {
    @NotEmpty
    private Set<@NotNull RoleName> roles;
    @NotNull
    private UserStatus status;
    private Long corporateClientId;
}
