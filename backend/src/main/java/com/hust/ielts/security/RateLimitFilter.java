package com.hust.ielts.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Lightweight in-memory sliding-window rate limiter for auth & AI endpoints.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private final boolean enabled;
    private final int authMaxPerMinute;
    private final int aiMaxPerMinute;
    private final Map<String, Deque<Long>> buckets = new ConcurrentHashMap<>();

    public RateLimitFilter(
            @Value("${app.rate-limit.enabled:true}") boolean enabled,
            @Value("${app.rate-limit.auth-per-minute:30}") int authMaxPerMinute,
            @Value("${app.rate-limit.ai-per-minute:20}") int aiMaxPerMinute) {
        this.enabled = enabled;
        this.authMaxPerMinute = authMaxPerMinute;
        this.aiMaxPerMinute = aiMaxPerMinute;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {
        if (!enabled) {
            filterChain.doFilter(request, response);
            return;
        }

        String uri = request.getRequestURI();
        String method = request.getMethod();
        int limit = -1;
        String scope = null;

        if (("POST".equalsIgnoreCase(method)
                && (uri.equals("/api/v1/auth/login")
                || uri.equals("/api/v1/auth/register")
                || uri.equals("/api/v1/auth/verify-email")
                || uri.equals("/api/v1/auth/resend-verification")
                || uri.equals("/api/v1/auth/forgot-password")
                || uri.equals("/api/v1/auth/reset-password")
                || uri.equals("/api/v1/auth/oauth/demo")
                || uri.equals("/api/v1/auth/oauth/exchange")
                || uri.equals("/api/v1/auth/oauth/edu-otp/request")
                || uri.equals("/api/v1/auth/oauth/edu-otp/verify")))
                || ("GET".equalsIgnoreCase(method)
                && uri.startsWith("/api/v1/auth/oauth/")
                && (uri.endsWith("/authorize") || uri.endsWith("/callback")))) {
            limit = authMaxPerMinute;
            scope = "auth";
        } else if ("POST".equalsIgnoreCase(method)
                && (uri.endsWith("/submit/writing")
                || uri.endsWith("/submit/speaking")
                || uri.equals("/api/v1/vocab/lookup"))) {
            limit = aiMaxPerMinute;
            scope = "ai";
        }

        if (limit > 0 && scope != null) {
            String key = scope + ":" + resolveClientIp(request);
            if (!allowRequest(key, limit)) {
                response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.setCharacterEncoding("UTF-8");
                response.getWriter().write(
                        "{\"success\":false,\"code\":\"RATE_LIMIT_EXCEEDED\","
                                + "\"message\":\"Bạn gửi yêu cầu quá nhanh. Vui lòng chờ 1 phút rồi thử lại.\"}");
                return;
            }
        }
        filterChain.doFilter(request, response);
    }

    private boolean allowRequest(String key, int maxRequests) {
        long now = Instant.now().toEpochMilli();
        long cutoff = now - 60_000L;
        Deque<Long> deque = buckets.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (deque) {
            while (!deque.isEmpty() && deque.peekFirst() < cutoff) {
                deque.pollFirst();
            }
            if (deque.size() >= maxRequests) {
                return false;
            }
            deque.addLast(now);
            return true;
        }
    }

    private String resolveClientIp(HttpServletRequest request) {
        String xff = request.getHeader("X-Forwarded-For");
        if (xff != null && !xff.isBlank()) {
            return xff.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }
}
