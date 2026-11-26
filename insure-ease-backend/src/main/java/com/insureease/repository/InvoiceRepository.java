package com.insureease.repository;

import com.insureease.entity.Invoice;
import com.insureease.enums.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;

import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    List<Invoice> findByCorporateClientId(Long corporateClientId);
    List<Invoice> findByStatus(InvoiceStatus status);
    boolean existsByPolicyIdAndPeriodStartAndPeriodEnd(Long policyId,
                                                       java.time.LocalDate periodStart,
                                                       java.time.LocalDate periodEnd);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from Invoice i where i.id = :id")
    Optional<Invoice> findByIdForUpdate(@Param("id") Long id);
}
