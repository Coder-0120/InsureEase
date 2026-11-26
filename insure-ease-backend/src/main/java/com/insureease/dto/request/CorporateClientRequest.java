package com.insureease.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CorporateClientRequest {
    @NotBlank
    @Size(max = 200)
    private String companyName;
    @NotBlank
    @Size(max = 100)
    private String registrationNumber;
    @Size(max = 150)
    private String industry;
    @NotBlank
    @Email
    @Size(max = 150)
    private String contactEmail;
    @Size(max = 20)
    private String contactPhone;
    @Size(max = 1000)
    private String address;
    private Long contactUserId;
}
