package com.insureease.repository;

import com.insureease.entity.EmployeeEnrollment;
import com.insureease.enums.EnrollmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmployeeEnrollmentRepository extends JpaRepository<EmployeeEnrollment, Long> {
    List<EmployeeEnrollment> findByEmployeeId(Long employeeId);
    List<EmployeeEnrollment> findByPolicyId(Long policyId);
    List<EmployeeEnrollment> findByPolicyCorporateClientId(Long corporateClientId);
    Optional<EmployeeEnrollment> findByPolicyIdAndEmployeeId(Long policyId, Long employeeId);
    boolean existsByPolicyIdAndEmployeeIdAndStatus(Long policyId, Long employeeId, EnrollmentStatus status);
}
