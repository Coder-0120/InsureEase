package com.insureease.service;

import com.insureease.dto.request.*;
import com.insureease.dto.response.*;
import com.insureease.entity.*;
import com.insureease.enums.*;
import com.insureease.exception.BadRequestException;
import com.insureease.exception.ResourceNotFoundException;
import com.insureease.exception.UnauthorizedException;
import com.insureease.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CorporateClientService {

    private final CorporateClientRepository corporateClientRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PolicyPlanRepository policyPlanRepository;
    private final PolicyRepository policyRepository;
    private final EmployeeEnrollmentRepository enrollmentRepository;
    private final UnderwritingApplicationRepository underwritingRepository;
    private final PolicyRenewalRepository renewalRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public CorporateClientResponse createCorporateClient(CorporateClientRequest request) {
        if (corporateClientRepository.existsByRegistrationNumber(request.getRegistrationNumber())) {
            throw new BadRequestException("Registration number is already in use");
        }
        CorporateClient client = CorporateClient.builder()
            .companyName(request.getCompanyName().trim())
            .registrationNumber(request.getRegistrationNumber().trim())
            .industry(request.getIndustry())
            .contactEmail(request.getContactEmail())
            .contactPhone(request.getContactPhone())
            .address(request.getAddress())
            .status(CorporateStatus.ACTIVE)
            .build();
        CorporateClient saved = corporateClientRepository.save(client);
        if (request.getContactUserId() != null) {
            assignContact(saved, request.getContactUserId());
        }
        return toResponse(saved);
    }

    @Transactional
    public CorporateClientResponse updateCorporateClient(Long id, CorporateClientRequest request) {
        CorporateClient client = findCorporateClient(id);
        corporateClientRepository.findByRegistrationNumber(request.getRegistrationNumber())
            .filter(existing -> !existing.getId().equals(id))
            .ifPresent(existing -> { throw new BadRequestException("Registration number is already in use"); });
        client.setCompanyName(request.getCompanyName().trim());
        client.setRegistrationNumber(request.getRegistrationNumber().trim());
        client.setIndustry(request.getIndustry());
        client.setContactEmail(request.getContactEmail());
        client.setContactPhone(request.getContactPhone());
        client.setAddress(request.getAddress());
        if (request.getContactUserId() != null) {
            assignContact(client, request.getContactUserId());
        }
        return toResponse(corporateClientRepository.save(client));
    }

    @Transactional
    public CorporateClientResponse updateCorporateStatus(Long id, CorporateStatus status) {
        CorporateClient client = findCorporateClient(id);
        client.setStatus(status);
        return toResponse(corporateClientRepository.save(client));
    }

    @Transactional
    public CorporateClientResponse assignContact(Long clientId, Long userId) {
        CorporateClient client = findCorporateClient(clientId);
        assignContact(client, userId);
        return toResponse(client);
    }

    @Transactional(readOnly = true)
    public List<CorporateClientResponse> getAllCorporateClients() {
        return corporateClientRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CorporateClientResponse getCorporateClient(Long id) {
        CorporateClient client = requireCompanyAccess(id);
        return toResponse(client);
    }

    @Transactional(readOnly = true)
    public CorporateClientResponse getMyCorporateClient() {
        User actor = currentUser();
        if (actor.getCorporateClient() == null) {
            throw new ResourceNotFoundException("CorporateClient", "user", actor.getId());
        }
        return toResponse(actor.getCorporateClient());
    }

    @Transactional
    public UserResponse createEmployee(Long clientId, EmployeeRequest request) {
        CorporateClient client = requireCompanyAccess(clientId);
        ensureActiveClient(client);
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already in use");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username is already taken");
        }
        Role employeeRole = roleRepository.findByName(RoleName.ROLE_EMPLOYEE)
            .orElseThrow(() -> new BadRequestException("Employee role is not initialized"));
        User employee = User.builder()
            .email(request.getEmail().trim().toLowerCase())
            .username(request.getUsername().trim())
            .password(passwordEncoder.encode(request.getPassword()))
            .firstName(request.getFirstName().trim())
            .lastName(request.getLastName().trim())
            .phone(request.getPhone())
            .employeeNumber(request.getEmployeeNumber())
            .corporateClient(client)
            .roles(Set.of(employeeRole))
            .build();
        return toUserResponse(userRepository.save(employee));
    }

    @Transactional
    public UserResponse updateEmployeeStatus(Long clientId, Long employeeId, UserStatus status) {
        CorporateClient client = requireCompanyAccess(clientId);
        User employee = userRepository.findById(employeeId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", employeeId));
        if (employee.getCorporateClient() == null
                || !employee.getCorporateClient().getId().equals(client.getId())
                || !hasRole(employee, RoleName.ROLE_EMPLOYEE)) {
            throw new UnauthorizedException("User is not an employee of this corporate client");
        }
        employee.setStatus(status);
        if (status != UserStatus.ACTIVE) {
            enrollmentRepository.findByEmployeeId(employeeId).stream()
                .filter(e -> e.getStatus() == EnrollmentStatus.ACTIVE)
                .forEach(e -> e.setStatus(EnrollmentStatus.TERMINATED));
        }
        return toUserResponse(userRepository.save(employee));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getEmployees(Long clientId) {
        requireCompanyAccess(clientId);
        return userRepository.findByCorporateClientId(clientId).stream()
            .filter(u -> u.getRoles().stream().anyMatch(r -> r.getName() == RoleName.ROLE_EMPLOYEE))
            .map(this::toUserResponse)
            .toList();
    }

    @Transactional
    public UnderwritingResponse submitUnderwriting(Long clientId, UnderwritingRequest request) {
        CorporateClient client = requireCompanyAccess(clientId);
        ensureActiveClient(client);
        User actor = currentUser();
        PolicyPlan plan = policyPlanRepository.findById(request.getPlanId())
            .orElseThrow(() -> new ResourceNotFoundException("PolicyPlan", "id", request.getPlanId()));
        if (!Boolean.TRUE.equals(plan.getActive())) {
            throw new BadRequestException("The selected product is inactive");
        }
        if (!Boolean.TRUE.equals(plan.getGroupEligible())) {
            throw new BadRequestException("The selected product is not eligible for group coverage");
        }
        if (request.getRequestedCoverage().compareTo(plan.getCoverageAmount()) > 0) {
            throw new BadRequestException("Requested coverage exceeds the product limit");
        }
        UnderwritingApplication application = UnderwritingApplication.builder()
            .applicationNumber("UWA-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase())
            .corporateClient(client)
            .plan(plan)
            .submittedBy(actor)
            .employeeCount(request.getEmployeeCount())
            .requestedStartDate(request.getRequestedStartDate())
            .requestedCoverage(request.getRequestedCoverage())
            .status(UnderwritingStatus.SUBMITTED)
            .build();
        return toResponse(underwritingRepository.save(application));
    }

    @Transactional(readOnly = true)
    public List<UnderwritingResponse> getUnderwritingApplications(Long clientId) {
        User actor = currentUser();
        List<UnderwritingApplication> applications;
        if (clientId != null) {
            requireCompanyAccess(clientId);
            applications = underwritingRepository.findByCorporateClientId(clientId);
        } else if (isAdmin(actor) || hasRole(actor, RoleName.ROLE_INSURANCE_MANAGER)) {
            applications = underwritingRepository.findAll();
        } else {
            throw new UnauthorizedException("You cannot review underwriting applications");
        }
        return applications.stream().map(this::toResponse).toList();
    }

    @Transactional
    public UnderwritingResponse reviewUnderwriting(Long id, ReviewUnderwritingRequest request) {
        User reviewer = currentUser();
        UnderwritingApplication application = underwritingRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("UnderwritingApplication", "id", id));
        if (application.getStatus() != UnderwritingStatus.SUBMITTED
                && application.getStatus() != UnderwritingStatus.UNDER_REVIEW) {
            throw new BadRequestException("Only submitted or in-review applications can be decided");
        }
        if (request.getStatus() != UnderwritingStatus.UNDER_REVIEW
                && request.getStatus() != UnderwritingStatus.APPROVED
                && request.getStatus() != UnderwritingStatus.REJECTED) {
            throw new BadRequestException("Review status must be UNDER_REVIEW, APPROVED, or REJECTED");
        }
        application.setReviewedBy(reviewer);
        application.setRemarks(request.getRemarks());
        application.setStatus(request.getStatus());
        if (request.getStatus() == UnderwritingStatus.APPROVED) {
            Policy policy = Policy.builder()
                .policyNumber("GRP-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase())
                .corporateClient(application.getCorporateClient())
                .plan(application.getPlan())
                .employeeCapacity(application.getEmployeeCount())
                .coverageAmount(application.getRequestedCoverage())
                .premiumAmount(application.getPlan().getBasePremium()
                    .multiply(BigDecimal.valueOf(application.getEmployeeCount())))
                .startDate(application.getRequestedStartDate())
                .endDate(application.getRequestedStartDate().plusMonths(application.getPlan().getTenureMonths()))
                .status(PolicyStatus.ACTIVE)
                .adminRemarks(request.getRemarks())
                .build();
            application.setPolicy(policyRepository.save(policy));
        }
        return toResponse(underwritingRepository.save(application));
    }

    @Transactional(readOnly = true)
    public List<PolicyResponse> getCorporatePolicies(Long clientId) {
        requireCompanyAccess(clientId);
        return policyRepository.findByCorporateClientId(clientId).stream()
            .map(this::toPolicyResponse)
            .toList();
    }

    @Transactional
    public List<EnrollmentResponse> enrollEmployees(Long clientId, Long policyId,
                                                     EnrollEmployeesRequest request) {
        CorporateClient client = requireCompanyAccess(clientId);
        ensureActiveClient(client);
        Policy policy = policyRepository.findById(policyId)
            .orElseThrow(() -> new ResourceNotFoundException("Policy", "id", policyId));
        if (policy.getCorporateClient() == null || !policy.getCorporateClient().getId().equals(client.getId())) {
            throw new UnauthorizedException("Policy does not belong to this corporate client");
        }
        if (policy.getStatus() != PolicyStatus.ACTIVE) {
            throw new BadRequestException("Employees can only be enrolled in an approved policy");
        }
        long existing = enrollmentRepository.findByPolicyId(policyId).stream()
            .filter(e -> e.getStatus() == EnrollmentStatus.ACTIVE).count();
        if (existing + request.getEmployeeIds().stream().distinct().count() > policy.getEmployeeCapacity()) {
            throw new BadRequestException("The policy employee capacity would be exceeded");
        }
        List<EnrollmentResponse> result = request.getEmployeeIds().stream().distinct().map(employeeId -> {
            User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", employeeId));
            if (employee.getCorporateClient() == null
                    || !employee.getCorporateClient().getId().equals(client.getId())
                    || !hasRole(employee, RoleName.ROLE_EMPLOYEE)
                    || employee.getStatus() != UserStatus.ACTIVE) {
                throw new BadRequestException("Every selected user must be an active employee of this company");
            }
            if (enrollmentRepository.existsByPolicyIdAndEmployeeIdAndStatus(
                    policyId, employeeId, EnrollmentStatus.ACTIVE)) {
                throw new BadRequestException("An employee is already enrolled in this policy");
            }
            EmployeeEnrollment enrollment = EmployeeEnrollment.builder()
                .policy(policy)
                .employee(employee)
                .coverageAmount(policy.getCoverageAmount() != null
                    ? policy.getCoverageAmount() : policy.getPlan().getCoverageAmount())
                .premiumAmount(policy.getPlan().getBasePremium())
                .effectiveDate(policy.getStartDate())
                .status(EnrollmentStatus.ACTIVE)
                .build();
            return toResponse(enrollmentRepository.save(enrollment));
        }).toList();
        return result;
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getEmployeeEnrollments() {
        User employee = currentUser();
        if (!hasRole(employee, RoleName.ROLE_EMPLOYEE)) {
            throw new UnauthorizedException("Only employees can access personal group coverage");
        }
        return enrollmentRepository.findByEmployeeId(employee.getId()).stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getCompanyEnrollments(Long clientId) {
        requireCompanyAccess(clientId);
        return enrollmentRepository.findByPolicyCorporateClientId(clientId).stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public RenewalResponse requestRenewal(Long policyId, RenewalRequest request) {
        User actor = currentUser();
        Policy policy = policyRepository.findById(policyId)
            .orElseThrow(() -> new ResourceNotFoundException("Policy", "id", policyId));
        if (policy.getCorporateClient() != null) {
            CorporateClient client = requireCompanyAccess(policy.getCorporateClient().getId());
            ensureActiveClient(client);
        } else if (policy.getCustomer() == null || !policy.getCustomer().getId().equals(actor.getId())) {
            throw new UnauthorizedException("You cannot renew this policy");
        }
        if ((policy.getStatus() != PolicyStatus.ACTIVE && policy.getStatus() != PolicyStatus.EXPIRED)
                || policy.getEndDate() == null) {
            throw new BadRequestException("Only active or expired policies can be renewed");
        }
        if (request.getProposedStartDate().isBefore(policy.getEndDate())) {
            throw new BadRequestException("Renewal start date cannot precede the current policy end date");
        }
        boolean pendingExists = renewalRepository.findByPolicyId(policyId).stream()
            .anyMatch(r -> r.getStatus() == RenewalStatus.REQUESTED);
        if (pendingExists) {
            throw new BadRequestException("A renewal request is already pending for this policy");
        }
        PolicyRenewal renewal = PolicyRenewal.builder()
            .policy(policy)
            .requestedBy(actor)
            .proposedPremium(request.getProposedPremium())
            .proposedStartDate(request.getProposedStartDate())
            .status(RenewalStatus.REQUESTED)
            .build();
        return toResponse(renewalRepository.save(renewal));
    }

    @Transactional(readOnly = true)
    public List<RenewalResponse> getRenewals(Long clientId) {
        User actor = currentUser();
        List<PolicyRenewal> renewals;
        if (clientId != null) {
            requireCompanyAccess(clientId);
            renewals = renewalRepository.findByPolicyCorporateClientId(clientId);
        } else if (isAdmin(actor) || hasRole(actor, RoleName.ROLE_INSURANCE_MANAGER)) {
            renewals = renewalRepository.findAll();
        } else {
            renewals = renewalRepository.findAll().stream()
                .filter(r -> r.getRequestedBy().getId().equals(actor.getId())).toList();
        }
        return renewals.stream().map(this::toResponse).toList();
    }

    @Transactional
    public RenewalResponse reviewRenewal(Long id, ReviewRenewalRequest request) {
        PolicyRenewal renewal = renewalRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("PolicyRenewal", "id", id));
        if (renewal.getStatus() != RenewalStatus.REQUESTED) {
            throw new BadRequestException("Only requested renewals can be reviewed");
        }
        if (request.getStatus() != RenewalStatus.APPROVED && request.getStatus() != RenewalStatus.REJECTED) {
            throw new BadRequestException("Renewal decision must be APPROVED or REJECTED");
        }
        renewal.setReviewedBy(currentUser());
        renewal.setStatus(request.getStatus());
        renewal.setRemarks(request.getRemarks());
        if (request.getStatus() == RenewalStatus.APPROVED) {
            Policy policy = renewal.getPolicy();
            policy.setStartDate(renewal.getProposedStartDate());
            policy.setEndDate(renewal.getProposedStartDate().plusMonths(policy.getPlan().getTenureMonths()));
            policy.setPremiumAmount(renewal.getProposedPremium());
            policy.setStatus(PolicyStatus.ACTIVE);
            policyRepository.save(policy);
        }
        return toResponse(renewalRepository.save(renewal));
    }

    private void assignContact(CorporateClient client, Long userId) {
        User contact = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        if (contact.getCorporateClient() != null
                && !contact.getCorporateClient().getId().equals(client.getId())) {
            throw new BadRequestException("User is already associated with another corporate client");
        }
        Role role = roleRepository.findByName(RoleName.ROLE_CORPORATE_CLIENT)
            .orElseThrow(() -> new BadRequestException("Corporate client role is not initialized"));
        contact.setCorporateClient(client);
        contact.getRoles().add(role);
        userRepository.save(contact);
    }

    private CorporateClient requireCompanyAccess(Long id) {
        CorporateClient client = findCorporateClient(id);
        User actor = currentUser();
        if (!isAdmin(actor) && (actor.getCorporateClient() == null
                || !actor.getCorporateClient().getId().equals(id))) {
            throw new UnauthorizedException("You cannot access another corporate client's information");
        }
        return client;
    }

    private void ensureActiveClient(CorporateClient client) {
        if (client.getStatus() != CorporateStatus.ACTIVE) {
            throw new BadRequestException("The corporate client account is inactive");
        }
    }

    private CorporateClient findCorporateClient(Long id) {
        return corporateClientRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("CorporateClient", "id", id));
    }

    private User currentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    private boolean isAdmin(User user) {
        return hasRole(user, RoleName.ROLE_ADMIN) || hasRole(user, RoleName.ROLE_SUPER_ADMIN);
    }

    private boolean hasRole(User user, RoleName roleName) {
        return user.getRoles().stream().anyMatch(r -> r.getName() == roleName);
    }

    private CorporateClientResponse toResponse(CorporateClient client) {
        long employees = userRepository.findByCorporateClientId(client.getId()).stream()
            .filter(u -> hasRole(u, RoleName.ROLE_EMPLOYEE)).count();
        return CorporateClientResponse.builder()
            .id(client.getId())
            .companyName(client.getCompanyName())
            .registrationNumber(client.getRegistrationNumber())
            .industry(client.getIndustry())
            .contactEmail(client.getContactEmail())
            .contactPhone(client.getContactPhone())
            .address(client.getAddress())
            .status(client.getStatus())
            .employeeCount(employees)
            .policyCount(policyRepository.findByCorporateClientId(client.getId()).size())
            .build();
    }

    private UserResponse toUserResponse(User user) {
        return UserResponse.builder()
            .id(user.getId())
            .email(user.getEmail())
            .username(user.getUsername())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .phone(user.getPhone())
            .employeeNumber(user.getEmployeeNumber())
            .corporateClientId(user.getCorporateClient().getId())
            .corporateClientName(user.getCorporateClient().getCompanyName())
            .status(user.getStatus())
            .roles(user.getRoles().stream().map(r -> r.getName().name()).collect(Collectors.toSet()))
            .createdAt(user.getCreatedAt())
            .build();
    }

    private UnderwritingResponse toResponse(UnderwritingApplication app) {
        return UnderwritingResponse.builder()
            .id(app.getId())
            .applicationNumber(app.getApplicationNumber())
            .corporateClientId(app.getCorporateClient().getId())
            .companyName(app.getCorporateClient().getCompanyName())
            .planId(app.getPlan().getId())
            .planName(app.getPlan().getName())
            .policyId(app.getPolicy() != null ? app.getPolicy().getId() : null)
            .employeeCount(app.getEmployeeCount())
            .requestedStartDate(app.getRequestedStartDate())
            .requestedCoverage(app.getRequestedCoverage())
            .status(app.getStatus())
            .remarks(app.getRemarks())
            .submittedBy(app.getSubmittedBy().getEmail())
            .reviewedBy(app.getReviewedBy() != null ? app.getReviewedBy().getEmail() : null)
            .createdAt(app.getCreatedAt())
            .build();
    }

    private PolicyResponse toPolicyResponse(Policy p) {
        return PolicyResponse.builder()
            .id(p.getId())
            .policyNumber(p.getPolicyNumber())
            .planId(p.getPlan().getId())
            .planName(p.getPlan().getName())
            .planCategory(p.getPlan().getCategory())
            .coverageAmount(p.getCoverageAmount() != null ? p.getCoverageAmount() : p.getPlan().getCoverageAmount())
            .tenureMonths(p.getPlan().getTenureMonths())
            .employeeCapacity(p.getEmployeeCapacity())
            .corporateClientId(p.getCorporateClient().getId())
            .corporateClientName(p.getCorporateClient().getCompanyName())
            .startDate(p.getStartDate())
            .endDate(p.getEndDate())
            .premiumAmount(p.getPremiumAmount())
            .status(p.getStatus())
            .adminRemarks(p.getAdminRemarks())
            .createdAt(p.getCreatedAt())
            .build();
    }

    private EnrollmentResponse toResponse(EmployeeEnrollment enrollment) {
        return EnrollmentResponse.builder()
            .id(enrollment.getId())
            .policyId(enrollment.getPolicy().getId())
            .policyNumber(enrollment.getPolicy().getPolicyNumber())
            .planName(enrollment.getPolicy().getPlan().getName())
            .policyStartDate(enrollment.getPolicy().getStartDate())
            .policyEndDate(enrollment.getPolicy().getEndDate())
            .policyStatus(enrollment.getPolicy().getStatus().name())
            .employeeId(enrollment.getEmployee().getId())
            .employeeName(enrollment.getEmployee().getFirstName() + " " + enrollment.getEmployee().getLastName())
            .employeeEmail(enrollment.getEmployee().getEmail())
            .coverageAmount(enrollment.getCoverageAmount())
            .premiumAmount(enrollment.getPremiumAmount())
            .effectiveDate(enrollment.getEffectiveDate())
            .status(enrollment.getStatus())
            .build();
    }

    private RenewalResponse toResponse(PolicyRenewal renewal) {
        return RenewalResponse.builder()
            .id(renewal.getId())
            .policyId(renewal.getPolicy().getId())
            .policyNumber(renewal.getPolicy().getPolicyNumber())
            .proposedPremium(renewal.getProposedPremium())
            .proposedStartDate(renewal.getProposedStartDate())
            .status(renewal.getStatus())
            .remarks(renewal.getRemarks())
            .build();
    }
}
