package com.insureease.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class EnrollEmployeesRequest {
    @NotEmpty
    private List<@NotNull Long> employeeIds;
}
