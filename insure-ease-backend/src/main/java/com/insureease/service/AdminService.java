package com.insureease.service;

import com.insureease.dto.response.AdminStatsResponse;
import com.insureease.dto.response.AdminReportResponse;
import com.insureease.entity.Invoice;
import com.insureease.entity.Payment;
import com.insureease.enums.ClaimStatus;
import com.insureease.enums.CorporateStatus;
import com.insureease.enums.InvoiceStatus;
import com.insureease.enums.PaymentStatus;
import com.insureease.enums.PolicyStatus;
import com.insureease.enums.RenewalStatus;
import com.insureease.enums.RoleName;
import com.insureease.enums.UnderwritingStatus;
import com.insureease.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final PolicyPlanRepository policyPlanRepository;
    private final PolicyRepository policyRepository;
    private final ClaimRepository claimRepository;
    private final PaymentRepository paymentRepository;
    private final CorporateClientRepository corporateClientRepository;
    private final UnderwritingApplicationRepository underwritingRepository;
    private final PolicyRenewalRepository renewalRepository;
    private final InvoiceRepository invoiceRepository;

    @Transactional(readOnly = true)
    public AdminStatsResponse getStats() {
        BigDecimal totalRevenue = paymentRepository.findAll().stream()
            .filter(p -> p.getStatus() == PaymentStatus.SUCCESS)
            .map(Payment::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return AdminStatsResponse.builder()
            .totalUsers(userRepository.count())
            .activePlans(policyPlanRepository.findByActiveTrue().size())
            .totalPolicies(policyRepository.count())
            .pendingPolicies(policyRepository.findByStatus(PolicyStatus.PENDING).size())
            .activePolicies(policyRepository.findByStatus(PolicyStatus.ACTIVE).size())
            .totalClaims(claimRepository.count())
            .pendingClaims(claimRepository.findByStatus(ClaimStatus.FILED).size()
                + claimRepository.findByStatus(ClaimStatus.UNDER_REVIEW).size())
            .totalRevenue(totalRevenue)
            .build();
    }

    @Transactional(readOnly = true)
    public AdminReportResponse getReport() {
        BigDecimal outstanding = BigDecimal.ZERO;
        var successfulPayments = paymentRepository.findAll().stream()
            .filter(p -> p.getStatus() == PaymentStatus.SUCCESS)
            .toList();
        for (Invoice invoice : invoiceRepository.findAll()) {
            if (invoice.getStatus() == InvoiceStatus.OUTSTANDING
                    || invoice.getStatus() == InvoiceStatus.PARTIALLY_PAID) {
                BigDecimal paid = successfulPayments.stream()
                    .filter(payment -> payment.getInvoice() != null
                        && payment.getInvoice().getId().equals(invoice.getId()))
                    .map(Payment::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
                outstanding = outstanding.add(invoice.getAmount().subtract(paid));
            }
        }
        long openClaims = claimRepository.countByStatus(ClaimStatus.FILED)
            + claimRepository.countByStatus(ClaimStatus.UNDER_REVIEW);
        return AdminReportResponse.builder()
            .corporateClients(corporateClientRepository.countByStatus(CorporateStatus.ACTIVE))
            .employees(userRepository.countDistinctByRolesName(RoleName.ROLE_EMPLOYEE))
            .pendingUnderwritingApplications(underwritingRepository.countByStatus(UnderwritingStatus.SUBMITTED)
                + underwritingRepository.countByStatus(UnderwritingStatus.UNDER_REVIEW))
            .pendingRenewals(renewalRepository.countByStatus(RenewalStatus.REQUESTED))
            .openClaims(openClaims)
            .outstandingInvoices(invoiceRepository.findByStatus(InvoiceStatus.OUTSTANDING).size()
                + invoiceRepository.findByStatus(InvoiceStatus.PARTIALLY_PAID).size())
            .outstandingBalance(outstanding)
            .build();
    }
}
