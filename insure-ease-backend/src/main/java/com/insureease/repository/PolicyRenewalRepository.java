package com.insureease.repository;

import com.insureease.entity.PolicyRenewal;
import com.insureease.enums.RenewalStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PolicyRenewalRepository extends JpaRepository<PolicyRenewal, Long> {
    List<PolicyRenewal> findByPolicyCorporateClientId(Long corporateClientId);
    List<PolicyRenewal> findByStatus(RenewalStatus status);
    List<PolicyRenewal> findByPolicyId(Long policyId);
    long countByStatus(RenewalStatus status);
}
