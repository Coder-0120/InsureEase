package com.insureease.repository;

import com.insureease.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByUserId(Long userId);
    List<Payment> findByPolicyId(Long policyId);
    List<Payment> findByInvoiceId(Long invoiceId);
    boolean existsByTransactionRef(String transactionRef);
}
