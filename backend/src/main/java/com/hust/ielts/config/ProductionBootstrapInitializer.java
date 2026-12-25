package com.hust.ielts.config;

import com.hust.ielts.entity.User;
import com.hust.ielts.enums.PlanTier;
import com.hust.ielts.enums.Role;
import com.hust.ielts.repository.UserRepository;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Ensures production deployments never boot with zero admin accounts even when dev seeds are skipped.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ProductionBootstrapInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap.admin-email:admin@ielts.local}")
    private String adminEmail;

    @Value("${app.bootstrap.admin-password:}")
    private String adminPassword;

    @Value("${app.bootstrap.admin-name:Quản trị hệ thống IELTS HUST}")
    private String adminName;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.count() > 0) {
            return;
        }
        if (adminPassword == null || adminPassword.isBlank()) {
            log.warn("Database has 0 users and APP_BOOTSTRAP_ADMIN_PASSWORD is empty. Set ADMIN_INIT_PASSWORD to auto-create the initial admin.");
            return;
        }
        String normalizedEmail = adminEmail.trim().toLowerCase(Locale.ROOT);
        User admin = new User();
        admin.setEmail(normalizedEmail);
        admin.setFullName(adminName);
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ADMIN);
        admin.setActive(true);
        admin.setPlanTier(PlanTier.VIP);
        admin.setAiQuotaLimit(-1);
        userRepository.save(admin);
        log.info("Bootstrapped initial ADMIN user: {}", normalizedEmail);
    }
}
