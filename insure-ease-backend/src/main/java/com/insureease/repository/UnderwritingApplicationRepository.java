package com.insureease.repository;

import com.insureease.entity.UnderwritingApplication;
import com.insureease.enums.UnderwritingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UnderwritingApplicationRepository extends JpaRepository<UnderwritingApplication, Long> {
    List<UnderwritingApplication> findByCorporateClientId(Long corporateClientId);
    List<UnderwritingApplication> findByStatus(UnderwritingStatus status);
    long countByStatus(UnderwritingStatus status);
}
