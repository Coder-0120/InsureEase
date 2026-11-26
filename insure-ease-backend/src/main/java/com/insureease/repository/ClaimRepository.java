package com.insureease.repository;

import com.insureease.entity.Claim;
import com.insureease.enums.ClaimStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ClaimRepository extends JpaRepository<Claim, Long> {
    List<Claim> findByClaimantId(Long claimantId);
    List<Claim> findByPolicyId(Long policyId);
    List<Claim> findByPolicyCorporateClientId(Long corporateClientId);
    List<Claim> findByStatus(ClaimStatus status);
    long countByStatus(ClaimStatus status);
}
