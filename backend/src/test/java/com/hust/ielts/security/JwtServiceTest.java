package com.hust.ielts.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.hust.ielts.config.JwtConfig;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.Role;
import io.jsonwebtoken.ExpiredJwtException;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

class JwtServiceTest {

    private static JwtService createService(long expirationMs) {
        JwtConfig config = new JwtConfig();
        config.setSecret("ielts-hust-test-jwt-secret-key-at-least-32-bytes-long");
        config.setExpirationMs(expirationMs);
        return new JwtService(config);
    }

    private static User sampleUser() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("student@ielts.local");
        user.setPasswordHash("$2a$10$hash");
        user.setFullName("Test Student");
        user.setRole(Role.STUDENT);
        user.setActive(true);
        return user;
    }

    private static UserDetails userDetailsFor(String email) {
        return org.springframework.security.core.userdetails.User.builder()
                .username(email)
                .password("ignored")
                .authorities(List.of(new SimpleGrantedAuthority("ROLE_STUDENT")))
                .build();
    }

    @Test
    void generatesAndValidatesTokenForMatchingUser() {
        JwtService service = createService(86_400_000L);
        User user = sampleUser();

        String token = service.generateToken(user);

        assertEquals("student@ielts.local", service.extractUsername(token));
        assertTrue(service.isTokenValid(token, userDetailsFor("student@ielts.local")));
    }

    @Test
    void rejectsTokenForDifferentUser() {
        JwtService service = createService(86_400_000L);
        String token = service.generateToken(sampleUser());

        assertFalse(service.isTokenValid(token, userDetailsFor("other@ielts.local")));
    }

    @Test
    void throwsExpiredJwtExceptionWhenTokenExpired() {
        JwtService service = createService(-1000L);
        String token = service.generateToken(sampleUser());

        assertThrows(ExpiredJwtException.class, () -> service.extractUsername(token));
    }
}
