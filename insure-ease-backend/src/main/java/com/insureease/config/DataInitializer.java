package com.insureease.config;

import com.insureease.entity.PolicyPlan;
import com.insureease.entity.Role;
import com.insureease.entity.User;
import com.insureease.enums.PolicyCategory;
import com.insureease.enums.RoleName;
import com.insureease.repository.PolicyPlanRepository;
import com.insureease.repository.RoleRepository;
import com.insureease.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PolicyPlanRepository policyPlanRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.default-admin.email}")
    private String adminEmail;

    @Value("${app.default-admin.password}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(String... args) {
        initRoles();
        initDefaultAdmin();
        initSamplePlans();
    }

    private void initRoles() {
        Arrays.stream(RoleName.values()).forEach(roleName -> {
            if (roleRepository.findByName(roleName).isEmpty()) {
                Role role = Role.builder()
                    .name(roleName)
                    .description(roleName.name().replace("ROLE_", "").replace("_", " ") + " role")
                    .build();
                roleRepository.save(role);
                log.info("Created role: {}", roleName);
            }
        });
    }

    private void initDefaultAdmin() {
        if (!userRepository.existsByEmail(adminEmail)) {
            Role adminRole = roleRepository.findByName(RoleName.ROLE_SUPER_ADMIN).orElseThrow();
            User admin = User.builder()
                .email(adminEmail)
                .username("superadmin")
                .password(passwordEncoder.encode(adminPassword))
                .firstName("Super")
                .lastName("Admin")
                .roles(Set.of(adminRole))
                .build();
            userRepository.save(admin);
            log.info("Default super admin created: {}", adminEmail);
        }
    }

    private void initSamplePlans() {
        if (policyPlanRepository.count() == 0) {
            List<PolicyPlan> plans = List.of(
                PolicyPlan.builder()
                    .name("ShieldCare Family Health")
                    .category(PolicyCategory.HEALTH)
                    .description("Cashless hospitalization across 8,500+ network hospitals, pre & post-hospitalization cover, and annual health checkups.")
                    .basePremium(new BigDecimal("12500.00"))
                    .coverageAmount(new BigDecimal("1000000.00"))
                    .tenureMonths(12)
                    .active(true)
                    .build(),
                PolicyPlan.builder()
                    .name("LifeGuard Term Protect")
                    .category(PolicyCategory.LIFE)
                    .description("Pure term life protection with accidental death benefit, critical illness rider, and flexible payout options.")
                    .basePremium(new BigDecimal("18000.00"))
                    .coverageAmount(new BigDecimal("10000000.00"))
                    .tenureMonths(120)
                    .active(true)
                    .build(),
                PolicyPlan.builder()
                    .name("DriveSafe Comprehensive Motor")
                    .category(PolicyCategory.VEHICLE)
                    .description("Zero-depreciation cover, 24x7 roadside assistance, engine protection, and third-party liability.")
                    .basePremium(new BigDecimal("8500.00"))
                    .coverageAmount(new BigDecimal("800000.00"))
                    .tenureMonths(12)
                    .active(true)
                    .build(),
                PolicyPlan.builder()
                    .name("HomeShield Complete")
                    .category(PolicyCategory.HOME)
                    .description("Protects your home structure and valuable contents against fire, natural calamities, and burglary.")
                    .basePremium(new BigDecimal("6500.00"))
                    .coverageAmount(new BigDecimal("2500000.00"))
                    .tenureMonths(24)
                    .active(true)
                    .build(),
                PolicyPlan.builder()
                    .name("GlobeTrotter Travel Assist")
                    .category(PolicyCategory.TRAVEL)
                    .description("Worldwide emergency medical cover, flight delay compensation, baggage loss, and passport assistance.")
                    .basePremium(new BigDecimal("3200.00"))
                    .coverageAmount(new BigDecimal("500000.00"))
                    .tenureMonths(6)
                    .active(true)
                    .build(),
                PolicyPlan.builder()
                    .name("BizProtect SME Shield")
                    .category(PolicyCategory.BUSINESS)
                    .description("Comprehensive commercial liability, office asset protection, and cyber-risk coverage for growing businesses.")
                    .basePremium(new BigDecimal("24000.00"))
                    .coverageAmount(new BigDecimal("5000000.00"))
                    .tenureMonths(12)
                    .active(true)
                    .build()
            );
            policyPlanRepository.saveAll(plans);
            log.info("Seeded {} sample policy plans", plans.size());
        }
    }
}
