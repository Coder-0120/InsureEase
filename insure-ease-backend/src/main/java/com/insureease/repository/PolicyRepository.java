package com.insureease.repository;

import com.insureease.entity.Policy;
import com.insureease.enums.PolicyStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PolicyRepository extends JpaRepository<Policy, Long> {
    List<Policy> findByCustomerId(Long customerId);
    List<Policy> findByCorporateClientId(Long corporateClientId);
    List<Policy> findByAgentId(Long agentId);
    List<Policy> findByStatus(PolicyStatus status);
    Optional<Policy> findByPolicyNumber(String policyNumber);
    boolean existsByPolicyNumber(String policyNumber);
}
