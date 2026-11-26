package com.insureease.repository;

import com.insureease.entity.PolicyPlan;
import com.insureease.enums.PolicyCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PolicyPlanRepository extends JpaRepository<PolicyPlan, Long> {
    List<PolicyPlan> findByActiveTrue();
    List<PolicyPlan> findByCategoryAndActiveTrue(PolicyCategory category);
}
