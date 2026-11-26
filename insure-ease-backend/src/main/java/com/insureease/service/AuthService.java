package com.insureease.service;

import com.insureease.dto.request.LoginRequest;
import com.insureease.dto.request.RegisterRequest;
import com.insureease.dto.response.AuthResponse;
import com.insureease.entity.Role;
import com.insureease.entity.User;
import com.insureease.enums.RoleName;
import com.insureease.exception.BadRequestException;
import com.insureease.repository.RoleRepository;
import com.insureease.repository.UserRepository;
import com.insureease.security.JwtTokenProvider;
import com.insureease.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already in use: " + request.getEmail());
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username already taken: " + request.getUsername());
        }

        Role customerRole = roleRepository.findByName(RoleName.ROLE_CUSTOMER)
            .orElseThrow(() -> new BadRequestException("Default role not found. Please run data initialization."));

        User user = User.builder()
            .email(request.getEmail())
            .username(request.getUsername())
            .password(passwordEncoder.encode(request.getPassword()))
            .firstName(request.getFirstName())
            .lastName(request.getLastName())
            .phone(request.getPhone())
            .address(request.getAddress())
            .dateOfBirth(request.getDateOfBirth())
            .roles(Set.of(customerRole))
            .build();

        userRepository.save(user);
        log.info("New user registered: {}", user.getEmail());

        Authentication auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        return buildAuthResponse(auth);
    }

    public AuthResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        return buildAuthResponse(auth);
    }

    public AuthResponse refreshToken(String refreshToken) {
        if (!jwtTokenProvider.validateToken(refreshToken)) {
            throw new BadRequestException("Invalid or expired refresh token");
        }
        String email = jwtTokenProvider.getEmailFromToken(refreshToken);
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new BadRequestException("User not found"));

        UserPrincipal principal = UserPrincipal.create(user);
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());
        String newAccess = jwtTokenProvider.generateAccessToken(auth);
        String newRefresh = jwtTokenProvider.generateRefreshToken(email);

        return AuthResponse.builder()
            .accessToken(newAccess)
            .refreshToken(newRefresh)
            .userId(user.getId())
            .email(user.getEmail())
            .username(user.getUsername())
            .roles(principal.getAuthorities().stream()
                .map(a -> a.getAuthority()).collect(Collectors.toList()))
            .build();
    }

    private AuthResponse buildAuthResponse(Authentication auth) {
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        String accessToken = jwtTokenProvider.generateAccessToken(auth);
        String refreshToken = jwtTokenProvider.generateRefreshToken(principal.getEmail());

        User user = userRepository.findByEmail(principal.getEmail()).orElseThrow();
        List<String> roles = principal.getAuthorities().stream()
            .map(a -> a.getAuthority()).collect(Collectors.toList());

        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .userId(principal.getId())
            .email(principal.getEmail())
            .username(user.getUsername())
            .roles(roles)
            .build();
    }
}
