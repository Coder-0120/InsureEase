package com.insureease.dto.request;

import com.insureease.enums.PolicyCategory;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class PolicyPlanRequest {
    @NotBlank
    @Size(max = 150)
    private String name;
    @NotNull
    private PolicyCategory category;
    @Size(max = 4000)
    private String description;
    @NotNull
    @DecimalMin("0.01")
    private BigDecimal basePremium;
    @NotNull
    @DecimalMin("0.01")
    private BigDecimal coverageAmount;
    @NotNull
    @Min(1)
    private Integer tenureMonths;
    private Boolean active = true;
    private Boolean groupEligible = true;
}
