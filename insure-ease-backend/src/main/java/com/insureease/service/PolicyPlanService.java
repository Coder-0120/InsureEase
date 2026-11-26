package com.insureease.service;

import com.insureease.entity.PolicyPlan;
import com.insureease.dto.request.PolicyPlanRequest;
import com.insureease.enums.PolicyCategory;
import com.insureease.exception.ResourceNotFoundException;
import com.insureease.repository.PolicyPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PolicyPlanService {

    private final PolicyPlanRepository policyPlanRepository;

    @Transactional(readOnly = true)
    public List<PolicyPlan> getAllActivePlans() {
        return policyPlanRepository.findByActiveTrue();
    }

    @Transactional(readOnly = true)
    public List<PolicyPlan> getAllPlansForAdmin() {
        return policyPlanRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<PolicyPlan> getPlansByCategory(PolicyCategory category) {
        return policyPlanRepository.findByCategoryAndActiveTrue(category);
    }

    @Transactional(readOnly = true)
    public PolicyPlan getPlanById(Long id) {
        return policyPlanRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("PolicyPlan", "id", id));
    }

    @Transactional
    public PolicyPlan createPlan(PolicyPlanRequest request) {
        PolicyPlan plan = PolicyPlan.builder()
            .name(request.getName().trim())
            .category(request.getCategory())
            .description(request.getDescription())
            .basePremium(request.getBasePremium())
            .coverageAmount(request.getCoverageAmount())
            .tenureMonths(request.getTenureMonths())
            .active(request.getActive() == null || request.getActive())
            .groupEligible(request.getGroupEligible() == null || request.getGroupEligible())
            .build();
        return policyPlanRepository.save(plan);
    }

    @Transactional
    public PolicyPlan updatePlan(Long id, PolicyPlanRequest updatedPlan) {
        PolicyPlan existing = getPlanById(id);
        existing.setName(updatedPlan.getName().trim());
        existing.setCategory(updatedPlan.getCategory());
        existing.setDescription(updatedPlan.getDescription());
        existing.setBasePremium(updatedPlan.getBasePremium());
        existing.setCoverageAmount(updatedPlan.getCoverageAmount());
        existing.setTenureMonths(updatedPlan.getTenureMonths());
        if (updatedPlan.getActive() != null) {
            existing.setActive(updatedPlan.getActive());
        }
        if (updatedPlan.getGroupEligible() != null) {
            existing.setGroupEligible(updatedPlan.getGroupEligible());
        }
        return policyPlanRepository.save(existing);
    }

    @Transactional
    public void deactivatePlan(Long id) {
        PolicyPlan plan = getPlanById(id);
        plan.setActive(false);
        policyPlanRepository.save(plan);
    }

    @Transactional
    public void activatePlan(Long id) {
        PolicyPlan plan = getPlanById(id);
        plan.setActive(true);
        policyPlanRepository.save(plan);
    }
}
