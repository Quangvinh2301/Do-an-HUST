package com.hust.ielts.security;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

class AuditorAwareImplTest {

    private final AuditorAwareImpl auditorAware = new AuditorAwareImpl();

    @AfterEach
    void clearContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void returnsSystemWhenNoAuthentication() {
        SecurityContextHolder.clearContext();
        assertEquals("SYSTEM", auditorAware.getCurrentAuditor().orElseThrow());
    }

    @Test
    void returnsSystemWhenAnonymousAuthentication() {
        AnonymousAuthenticationToken anon = new AnonymousAuthenticationToken(
                "key",
                "anonymousUser",
                List.of(new SimpleGrantedAuthority("ROLE_ANONYMOUS")));
        SecurityContextHolder.getContext().setAuthentication(anon);

        assertEquals("SYSTEM", auditorAware.getCurrentAuditor().orElseThrow());
    }

    @Test
    void returnsUsernameWhenAuthenticated() {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                "teacher@ielts.local",
                null,
                List.of(new SimpleGrantedAuthority("ROLE_TEACHER")));
        SecurityContextHolder.getContext().setAuthentication(auth);

        assertEquals("teacher@ielts.local", auditorAware.getCurrentAuditor().orElseThrow());
    }
}
