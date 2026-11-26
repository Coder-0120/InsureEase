package com.insureease.dto.response;

import com.insureease.enums.UserStatus;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserResponse {
    private Long id;
    private String email;
    private String username;
    private String firstName;
    private String lastName;
    private String phone;
    private String address;
    private Long corporateClientId;
    private String corporateClientName;
    private String employeeNumber;
    private LocalDate dateOfBirth;
    private UserStatus status;
    private Set<String> roles;
    private LocalDateTime createdAt;
}
