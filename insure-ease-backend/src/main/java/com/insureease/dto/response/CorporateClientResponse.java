package com.insureease.dto.response;

import com.insureease.enums.CorporateStatus;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CorporateClientResponse {
    private Long id;
    private String companyName;
    private String registrationNumber;
    private String industry;
    private String contactEmail;
    private String contactPhone;
    private String address;
    private CorporateStatus status;
    private long employeeCount;
    private long policyCount;
}
