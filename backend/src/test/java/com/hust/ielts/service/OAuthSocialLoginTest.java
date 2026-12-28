package com.hust.ielts.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.hust.ielts.config.JwtConfig;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.AuthProvider;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.security.JwtService;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import tools.jackson.databind.json.JsonMapper;

class OAuthSocialLoginTest {

    private static JwtService testJwtService() {
        JwtConfig cfg = new JwtConfig();
        cfg.setSecret("test-jwt-secret-key-at-least-32-chars-long-123456");
        cfg.setExpirationMs(3_600_000L);
        return new JwtService(cfg);
    }

    @Test
    void office365HustEnforcesEduDomainAndGrantsStudentBonus() {
        UserRepository userRepo = mock(UserRepository.class);
        NotificationService notif = mock(NotificationService.class);
        EmailService emailSvc = mock(EmailService.class);
        JwtService jwt = testJwtService();
        OAuthService svc = new OAuthService(
                userRepo, new BCryptPasswordEncoder(), jwt, notif, emailSvc,
                JsonMapper.builder().build());
        ReflectionTestUtils.setField(svc, "demoMode", true);

        assertTrue(OAuthService.isEduEmail("student.test@sis.hust.edu.vn"));
        assertTrue(OAuthService.isEduEmail("learner@vnu.edu.vn"));
        assertTrue(OAuthService.isHustEmail("faculty.test@hust.edu.vn"));
        assertFalse(OAuthService.isEduEmail("student@gmail.com"));

        // Non-.edu email MUST be rejected on Office 365 HUST login
        assertThrows(BadRequestException.class,
                () -> svc.demoLogin(AuthProvider.MICROSOFT_HUST, "random@gmail.com", "Random User"));

        when(userRepo.findByAuthProviderAndProviderSubject(any(), any())).thenReturn(Optional.empty());
        when(userRepo.findByEmail(any())).thenReturn(Optional.empty());
        when(userRepo.saveAndFlush(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            if (u.getId() == null) u.setId(UUID.randomUUID());
            return u;
        });

        var auth = svc.demoLogin(AuthProvider.MICROSOFT_HUST, "student.test@sis.hust.edu.vn", "Nguyễn Minh An");
        assertNotNull(auth.accessToken());
        assertEquals(AuthProvider.MICROSOFT_HUST, auth.user().getAuthProvider());
        assertEquals("Đại học Bách khoa Hà Nội (Office 365)", auth.user().getStudentOrg());
        assertEquals(15, auth.user().getAiQuotaLimit());
        assertTrue(Boolean.TRUE.equals(auth.user().getEmailVerified()));
    }

    @Test
    void googleAndFacebookLoginIssueValidJwt() {
        UserRepository userRepo = mock(UserRepository.class);
        NotificationService notif = mock(NotificationService.class);
        EmailService emailSvc = mock(EmailService.class);
        JwtService jwt = testJwtService();
        OAuthService svc = new OAuthService(
                userRepo, new BCryptPasswordEncoder(), jwt, notif, emailSvc,
                JsonMapper.builder().build());
        ReflectionTestUtils.setField(svc, "demoMode", true);

        when(userRepo.findByAuthProviderAndProviderSubject(any(), any())).thenReturn(Optional.empty());
        when(userRepo.findByEmail(any())).thenReturn(Optional.empty());
        when(userRepo.saveAndFlush(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            if (u.getId() == null) u.setId(UUID.randomUUID());
            return u;
        });

        var gAuth = svc.demoLogin(AuthProvider.GOOGLE, "ielts.learner@gmail.com", "Nguyễn An");
        assertNotNull(gAuth.accessToken());
        assertEquals(AuthProvider.GOOGLE, gAuth.user().getAuthProvider());
        assertEquals(10, gAuth.user().getAiQuotaLimit());

        var fbAuth = svc.demoLogin(AuthProvider.FACEBOOK, "learner.fb@facebook.com", "Trần Bình");
        assertNotNull(fbAuth.accessToken());
        assertEquals(AuthProvider.FACEBOOK, fbAuth.user().getAuthProvider());
    }
}
