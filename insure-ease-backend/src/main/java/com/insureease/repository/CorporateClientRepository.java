package com.insureease.repository;

import com.insureease.entity.CorporateClient;
import com.insureease.enums.CorporateStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CorporateClientRepository extends JpaRepository<CorporateClient, Long> {
    Optional<CorporateClient> findByRegistrationNumber(String registrationNumber);
    boolean existsByRegistrationNumber(String registrationNumber);
    long countByStatus(CorporateStatus status);
}
