package com.insureease.service;

import com.insureease.dto.response.UserResponse;
import com.insureease.dto.request.UpdateUserRequest;
import com.insureease.entity.CorporateClient;
import com.insureease.entity.Role;
import com.insureease.entity.User;
import com.insureease.enums.RoleName;
import com.insureease.exception.BadRequestException;
import com.insureease.exception.ResourceNotFoundException;
import com.insureease.exception.UnauthorizedException;
import com.insureease.repository.CorporateClientRepository;
import com.insureease.repository.RoleRepository;
import com.insureease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final CorporateClientRepository corporateClientRepository;

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional
    public UserResponse updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        String actorEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User actor = userRepository.findByEmail(actorEmail)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", actorEmail));
        boolean isSuperAdmin = actor.getRoles().stream()
            .anyMatch(role -> role.getName() == RoleName.ROLE_SUPER_ADMIN);
        if (request.getRoles().contains(RoleName.ROLE_SUPER_ADMIN) && !isSuperAdmin) {
            throw new UnauthorizedException("Only a super administrator can assign the super administrator role");
        }
        Set<Role> roles = request.getRoles().stream()
            .map(name -> roleRepository.findByName(name)
                .orElseThrow(() -> new BadRequestException("Role is not initialized: " + name)))
            .collect(Collectors.toSet());
        boolean requiresCompany = request.getRoles().contains(RoleName.ROLE_CORPORATE_CLIENT)
            || request.getRoles().contains(RoleName.ROLE_EMPLOYEE);
        CorporateClient client = null;
        if (request.getCorporateClientId() != null) {
            client = corporateClientRepository.findById(request.getCorporateClientId())
                .orElseThrow(() -> new ResourceNotFoundException(
                    "CorporateClient", "id", request.getCorporateClientId()));
        } else if (requiresCompany) {
            throw new BadRequestException("A corporate client must be selected for company users");
        }
        if (!requiresCompany && client != null) {
            throw new BadRequestException("Only corporate client and employee roles can be linked to a company");
        }
        user.setRoles(roles);
        user.setCorporateClient(client);
        user.setStatus(request.getStatus());
        return toResponse(userRepository.save(user));
    }

    private UserResponse toResponse(User user) {
        return UserResponse.builder()
            .id(user.getId())
            .email(user.getEmail())
            .username(user.getUsername())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .phone(user.getPhone())
            .address(user.getAddress())
            .dateOfBirth(user.getDateOfBirth())
            .corporateClientId(user.getCorporateClient() != null ? user.getCorporateClient().getId() : null)
            .corporateClientName(user.getCorporateClient() != null
                ? user.getCorporateClient().getCompanyName() : null)
            .employeeNumber(user.getEmployeeNumber())
            .status(user.getStatus())
            .roles(user.getRoles().stream()
                .map(r -> r.getName().name())
                .collect(Collectors.toSet()))
            .createdAt(user.getCreatedAt())
            .build();
    }
}
