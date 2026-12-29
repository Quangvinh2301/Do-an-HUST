package com.hust.ielts.service;

import com.hust.ielts.dto.response.AuthResponse;
import com.hust.ielts.dto.response.UserProfileResponse;
import com.hust.ielts.entity.User;
import com.hust.ielts.enums.AuthProvider;
import com.hust.ielts.enums.NotificationType;
import com.hust.ielts.enums.PlanTier;
import com.hust.ielts.enums.Role;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ForbiddenException;
import com.hust.ielts.repository.UserRepository;
import com.hust.ielts.security.JwtService;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@Slf4j
@Service
public class OAuthService {

    public static final int HUST_EDU_MONTHLY_QUOTA = 15;

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NotificationService notificationService;
    private final EmailService emailService;
    private final RestClient restClient;
    private final JsonMapper jsonMapper;
    private final SecureRandom secureRandom = new SecureRandom();

    private final Map<String, StateEntry> pendingStates = new ConcurrentHashMap<>();
    private final Map<String, ExchangeCodeEntry> pendingExchangeCodes = new ConcurrentHashMap<>();
    private final Map<String, EduOtpEntry> pendingEduOtps = new ConcurrentHashMap<>();

    @Value("${app.oauth.demo-mode:false}")
    private boolean demoMode;

    @Value("${app.auth.demo-otp-enabled:false}")
    private boolean demoOtpEnabled;

    @Value("${app.oauth.public-base-url:http://localhost:8080}")
    private String publicBaseUrl;

    @Value("${app.oauth.frontend-callback-url:http://localhost:5174/oauth/callback}")
    private String frontendCallbackUrl;

    @Value("${app.oauth.google.client-id:}")
    private String googleClientId;

    @Value("${app.oauth.google.client-secret:}")
    private String googleClientSecret;

    @Value("${app.oauth.facebook.client-id:}")
    private String facebookClientId;

    @Value("${app.oauth.facebook.client-secret:}")
    private String facebookClientSecret;

    @Value("${app.oauth.microsoft.client-id:}")
    private String microsoftClientId;

    @Value("${app.oauth.microsoft.client-secret:}")
    private String microsoftClientSecret;

    @Value("${app.oauth.microsoft.tenant-id:organizations}")
    private String microsoftTenantId;

    public OAuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            NotificationService notificationService,
            EmailService emailService,
            JsonMapper jsonMapper) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
        this.emailService = emailService;
        this.restClient = RestClient.create();
        this.jsonMapper = jsonMapper;
    }

    private record StateEntry(AuthProvider provider, Instant expiresAt) {}

    private record ExchangeCodeEntry(AuthResponse authResponse, Instant expiresAt) {}

    private record EduOtpEntry(String otpCode, String fullName, Instant expiresAt, int failedAttempts) {}

    public record EduOtpRequestResult(String email, String message, int expiresInMinutes) {}

    public record ProviderStatus(
            AuthProvider provider,
            String label,
            boolean configured,
            boolean demoEnabled,
            String authorizeUrl,
            String authMethod
    ) {}

    public record ExternalProfile(
            AuthProvider provider,
            String subject,
            String email,
            String fullName,
            String avatarUrl
    ) {}

    public List<ProviderStatus> listProviders() {
        String base = publicBaseUrl != null && publicBaseUrl.endsWith("/")
                ? publicBaseUrl.substring(0, publicBaseUrl.length() - 1)
                : (publicBaseUrl != null ? publicBaseUrl : "");
        boolean msOAuth = isConfigured(AuthProvider.MICROSOFT_HUST);
        boolean msEduOtp = !msOAuth && (emailService.isConfigured() || demoOtpEnabled);
        return List.of(
                new ProviderStatus(
                        AuthProvider.MICROSOFT_HUST,
                        "Office 365 Sinh viên (.edu)",
                        msOAuth || msEduOtp,
                        demoMode,
                        base + "/api/v1/auth/oauth/microsoft_hust/authorize",
                        msOAuth ? "OAUTH2" : "EDU_OTP"
                ),
                new ProviderStatus(
                        AuthProvider.GOOGLE,
                        "Google (Gmail)",
                        isConfigured(AuthProvider.GOOGLE),
                        demoMode,
                        base + "/api/v1/auth/oauth/google/authorize",
                        "OAUTH2"
                ),
                new ProviderStatus(
                        AuthProvider.FACEBOOK,
                        "Facebook",
                        isConfigured(AuthProvider.FACEBOOK),
                        demoMode,
                        base + "/api/v1/auth/oauth/facebook/authorize",
                        "OAUTH2"
                )
        );
    }

    public boolean isConfigured(AuthProvider provider) {
        return switch (provider) {
            case GOOGLE -> hasText(googleClientId) && hasText(googleClientSecret);
            case FACEBOOK -> hasText(facebookClientId) && hasText(facebookClientSecret);
            case MICROSOFT_HUST -> hasText(microsoftClientId) && hasText(microsoftClientSecret);
            case LOCAL -> false;
        };
    }

    public String getFrontendCallbackUrl() {
        return frontendCallbackUrl;
    }

    public String buildAuthorizeUrl(AuthProvider provider) {
        if (!isConfigured(provider)) {
            throw new BadRequestException("OAUTH_NOT_CONFIGURED",
                    "Chưa cấu hình Client ID / Secret cho " + provider + " trên máy chủ.");
        }
        cleanupExpiredStates();
        String state = generateSecureToken(32);
        pendingStates.put(state, new StateEntry(provider, Instant.now().plusSeconds(600)));

        String redirectUri = callbackUri(provider);
        return switch (provider) {
            case GOOGLE -> "https://accounts.google.com/o/oauth2/v2/auth"
                    + "?client_id=" + enc(googleClientId)
                    + "&redirect_uri=" + enc(redirectUri)
                    + "&response_type=code"
                    + "&scope=" + enc("openid email profile")
                    + "&prompt=select_account"
                    + "&state=" + enc(state);
            case FACEBOOK -> "https://www.facebook.com/v21.0/dialog/oauth"
                    + "?client_id=" + enc(facebookClientId)
                    + "&redirect_uri=" + enc(redirectUri)
                    + "&response_type=code"
                    + "&scope=" + enc("email,public_profile")
                    + "&state=" + enc(state);
            case MICROSOFT_HUST -> "https://login.microsoftonline.com/" + enc(microsoftTenantId) + "/oauth2/v2.0/authorize"
                    + "?client_id=" + enc(microsoftClientId)
                    + "&redirect_uri=" + enc(redirectUri)
                    + "&response_type=code"
                    + "&response_mode=query"
                    + "&scope=" + enc("openid profile email User.Read")
                    + "&prompt=select_account"
                    + "&state=" + enc(state);
            case LOCAL -> throw new BadRequestException("INVALID_PROVIDER", "Unsupported provider");
        };
    }

    @Transactional
    public AuthResponse handleCallback(AuthProvider provider, String code, String state) {
        if (!hasText(code) || !hasText(state)) {
            throw new BadRequestException("INVALID_CALLBACK", "Thiếu mã xác thực OAuth2 (code/state).");
        }
        StateEntry entry = pendingStates.remove(state);
        if (entry == null || entry.provider() != provider || entry.expiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("INVALID_STATE", "Phiên xác thực OAuth2 đã hết hạn hoặc không hợp lệ.");
        }
        ExternalProfile profile = exchangeAndFetchProfile(provider, code);
        return upsertAndIssueToken(profile);
    }

    /**
     * Issue a short-lived (60s), single-use exchange code so the long-lived JWT is never
     * exposed in browser URL history or proxy logs during OAuth2 redirects.
     */
    public String issueExchangeCode(AuthResponse authResponse) {
        cleanupExpiredExchangeCodes();
        String code = generateSecureToken(32);
        pendingExchangeCodes.put(code, new ExchangeCodeEntry(authResponse, Instant.now().plusSeconds(60)));
        return code;
    }

    public AuthResponse redeemExchangeCode(String code) {
        if (!hasText(code)) {
            throw new BadRequestException("INVALID_EXCHANGE_CODE", "Thiếu mã phiên OAuth2.");
        }
        ExchangeCodeEntry entry = pendingExchangeCodes.remove(code.trim());
        if (entry == null || entry.expiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("EXCHANGE_CODE_EXPIRED",
                    "Mã phiên đăng nhập OAuth2 đã hết hạn hoặc đã được sử dụng. Vui lòng đăng nhập lại.");
        }
        return entry.authResponse();
    }

    @Transactional
    public AuthResponse demoLogin(AuthProvider provider, String rawEmail, String rawFullName) {
        if (!demoMode) {
            throw new ForbiddenException("Chế độ đăng nhập Social Demo đang tắt ở môi trường Production.");
        }
        if (provider == null || provider == AuthProvider.LOCAL) {
            throw new BadRequestException("INVALID_PROVIDER", "Nhà cung cấp không hợp lệ.");
        }
        String email = normalizeEmail(rawEmail);
        if (email == null || !email.contains("@") || !email.contains(".")) {
            throw new BadRequestException("INVALID_EMAIL", "Vui lòng nhập địa chỉ email hợp lệ.");
        }

        validateProviderDomain(provider, email);

        String displayName = hasText(rawFullName) ? rawFullName.trim() : deriveNameFromEmail(email);
        String subject = "demo-" + provider.name().toLowerCase(Locale.ROOT) + "-" + email;
        return upsertAndIssueToken(new ExternalProfile(provider, subject, email, displayName, null));
    }

    public EduOtpRequestResult requestEduOtp(String rawEmail, String rawFullName) {
        String email = normalizeEmail(rawEmail);
        if (email == null || !email.contains("@") || !email.contains(".")) {
            throw new BadRequestException("INVALID_EMAIL", "Vui lòng nhập địa chỉ email trường học hợp lệ.");
        }
        validateProviderDomain(AuthProvider.MICROSOFT_HUST, email);

        if (!emailService.isConfigured() && !demoOtpEnabled) {
            throw new BadRequestException(
                    "EMAIL_SERVICE_UNAVAILABLE",
                    "Dịch vụ gửi email xác thực chưa sẵn sàng. Vui lòng thử lại sau."
            );
        }

        cleanupExpiredEduOtps();
        String otp = String.format("%06d", secureRandom.nextInt(1_000_000));
        String displayName = hasText(rawFullName) ? rawFullName.trim() : deriveNameFromEmail(email);
        pendingEduOtps.put(email, new EduOtpEntry(otp, displayName, Instant.now().plusSeconds(600), 0));

        if (emailService.isConfigured()) {
            try {
                emailService.sendEduOffice365Otp(email, displayName, otp);
            } catch (Exception ex) {
                pendingEduOtps.remove(email);
                log.error("Failed to send Office 365 .edu OTP email to {}: {}", email, ex.getMessage());
                throw new BadRequestException(
                        "EMAIL_SEND_FAILED",
                        "Không gửi được email tới " + email + ". Vui lòng kiểm tra lại địa chỉ hộp thư trường học và thử lại."
                );
            }
        } else {
            log.info("[DEV] Office 365 .edu OTP for {}: {}", email, otp);
        }

        return new EduOtpRequestResult(
                email,
                "Đã gửi mã xác thực 6 chữ số tới hộp thư Office 365 (" + email + "). Vui lòng kiểm tra mục Inbox hoặc Junk/Spam.",
                10
        );
    }

    @Transactional
    public AuthResponse verifyEduOtp(String rawEmail, String rawCode, String rawFullName) {
        String email = normalizeEmail(rawEmail);
        if (email == null) {
            throw new BadRequestException("INVALID_EMAIL", "Địa chỉ email không hợp lệ.");
        }
        validateProviderDomain(AuthProvider.MICROSOFT_HUST, email);

        EduOtpEntry entry = pendingEduOtps.get(email);
        if (entry == null || entry.expiresAt().isBefore(Instant.now())) {
            pendingEduOtps.remove(email);
            throw new BadRequestException("OTP_EXPIRED", "Mã xác thực đã hết hạn hoặc chưa được gửi. Vui lòng yêu cầu gửi mã mới.");
        }

        String submitted = rawCode == null ? "" : rawCode.trim();
        if (!entry.otpCode().equals(submitted)) {
            int attempts = entry.failedAttempts() + 1;
            if (attempts >= 5) {
                pendingEduOtps.remove(email);
                throw new BadRequestException("OTP_LOCKED", "Bạn đã nhập sai mã quá 5 lần. Vui lòng yêu cầu gửi mã mới.");
            }
            pendingEduOtps.put(email, new EduOtpEntry(entry.otpCode(), entry.fullName(), entry.expiresAt(), attempts));
            throw new BadRequestException("OTP_INVALID", "Mã xác thực 6 chữ số không chính xác. Vui lòng kiểm tra lại hộp thư.");
        }

        pendingEduOtps.remove(email);
        String displayName = hasText(rawFullName) ? rawFullName.trim() : entry.fullName();
        return upsertAndIssueToken(new ExternalProfile(
                AuthProvider.MICROSOFT_HUST,
                "edu-otp:" + email,
                email,
                displayName,
                null
        ));
    }

    private void cleanupExpiredEduOtps() {
        Instant now = Instant.now();
        pendingEduOtps.entrySet().removeIf(e -> e.getValue().expiresAt().isBefore(now));
    }

    public static boolean isEduEmail(String email) {
        if (email == null) return false;
        int at = email.lastIndexOf('@');
        if (at < 0 || at == email.length() - 1) return false;
        String domain = email.substring(at + 1).toLowerCase(Locale.ROOT).trim();
        return domain.endsWith(".edu") || domain.endsWith(".edu.vn") || domain.contains(".edu.");
    }

    public static boolean isHustEmail(String email) {
        if (email == null) return false;
        int at = email.lastIndexOf('@');
        if (at < 0 || at == email.length() - 1) return false;
        String domain = email.substring(at + 1).toLowerCase(Locale.ROOT).trim();
        return domain.equals("hust.edu.vn") || domain.endsWith(".hust.edu.vn");
    }

    public static String resolveStudentOrg(String email) {
        if (isHustEmail(email)) {
            return "Đại học Bách khoa Hà Nội (Office 365)";
        }
        if (isEduEmail(email)) {
            String domain = email.substring(email.lastIndexOf('@') + 1).toLowerCase(Locale.ROOT);
            return "Sinh viên Office 365 (" + domain + ")";
        }
        return null;
    }

    private void validateProviderDomain(AuthProvider provider, String email) {
        if (provider == AuthProvider.MICROSOFT_HUST && !isEduEmail(email)) {
            throw new BadRequestException(
                    "EDU_EMAIL_REQUIRED",
                    "Cổng Office 365 sinh viên chỉ chấp nhận email trường học có đuôi .edu (ví dụ: .edu, .edu.vn, .edu.au...).");
        }
    }

    private AuthResponse upsertAndIssueToken(ExternalProfile profile) {
        String email = normalizeEmail(profile.email());
        if (email == null) {
            throw new BadRequestException("EMAIL_MISSING",
                    "Tài khoản " + profile.provider() + " chưa chia sẻ địa chỉ email.");
        }
        validateProviderDomain(profile.provider(), email);

        Optional<User> existingOpt = Optional.empty();
        boolean matchedByProviderSubject = false;
        if (hasText(profile.subject())) {
            existingOpt = userRepository.findByAuthProviderAndProviderSubject(profile.provider(), profile.subject());
            matchedByProviderSubject = existingOpt.isPresent();
        }
        if (existingOpt.isEmpty()) {
            existingOpt = userRepository.findByEmail(email);
        }

        boolean isNew = existingOpt.isEmpty();
        User user;
        if (existingOpt.isPresent()) {
            user = existingOpt.get();
            if (!Boolean.TRUE.equals(user.getActive())) {
                throw new ForbiddenException("Tài khoản này đang bị khóa. Vui lòng liên hệ quản trị viên.");
            }
            // Prevent social-login email-collision takeover of privileged ADMIN / TEACHER accounts
            if (!matchedByProviderSubject && (user.getRole() == Role.ADMIN || user.getRole() == Role.TEACHER)) {
                throw new ForbiddenException(
                        "Tài khoản Quản trị viên / Giảng viên không hỗ trợ tự động liên kết qua mạng xã hội. "
                                + "Vui lòng đăng nhập bằng Email và Mật khẩu.");
            }
            if (user.getAuthProvider() == AuthProvider.LOCAL || user.getAuthProvider() == null) {
                user.setAuthProvider(profile.provider());
            }
            if (hasText(profile.subject()) && !hasText(user.getProviderSubject())) {
                user.setProviderSubject(profile.subject());
            }
            user.setEmailVerified(true);
            if (!hasText(user.getAvatarUrl()) && hasText(profile.avatarUrl())
                    && (profile.avatarUrl().startsWith("https://") || profile.avatarUrl().startsWith("http://"))) {
                user.setAvatarUrl(profile.avatarUrl());
            }
            if (profile.provider() == AuthProvider.MICROSOFT_HUST) {
                user.setStudentOrg(resolveStudentOrg(email));
                if (user.getPlanTier() == PlanTier.FREE
                        && (user.getAiQuotaLimit() == null || user.getAiQuotaLimit() < HUST_EDU_MONTHLY_QUOTA)) {
                    user.setAiQuotaLimit(HUST_EDU_MONTHLY_QUOTA);
                }
            }
            user = userRepository.save(user);
        } else {
            user = new User();
            user.setEmail(email);
            user.setFullName(hasText(profile.fullName()) ? profile.fullName().trim() : deriveNameFromEmail(email));
            user.setPasswordHash(passwordEncoder.encode("OAUTH-" + UUID.randomUUID()));
            user.setRole(Role.STUDENT);
            user.setActive(true);
            user.setAuthProvider(profile.provider());
            user.setProviderSubject(profile.subject());
            user.setEmailVerified(true);
            user.setPlanTier(PlanTier.FREE);
            user.setAiQuotaUsed(0);
            user.setAiQuotaResetAt(LocalDateTime.now());

            if (hasText(profile.avatarUrl())
                    && (profile.avatarUrl().startsWith("https://") || profile.avatarUrl().startsWith("http://"))) {
                user.setAvatarUrl(profile.avatarUrl());
            }

            if (profile.provider() == AuthProvider.MICROSOFT_HUST) {
                String org = resolveStudentOrg(email);
                user.setStudentOrg(org);
                user.setQualification(isHustEmail(email)
                        ? "Sinh viên ĐHBK Hà Nội (Office 365 .edu)"
                        : "Sinh viên xác thực Office 365 (.edu)");
                user.setAiQuotaLimit(HUST_EDU_MONTHLY_QUOTA);
            } else {
                user.setAiQuotaLimit(AiQuotaService.FREE_MONTHLY_LIMIT);
            }
            user = userRepository.saveAndFlush(user);
        }

        if (isNew && notificationService != null) {
            if (profile.provider() == AuthProvider.MICROSOFT_HUST) {
                notificationService.notifyUser(
                        user,
                        "Xác thực thành công tài khoản Office 365 (.edu)!",
                        "Chào mừng sinh viên " + user.getFullName() + " (" + user.getStudentOrg()
                                + "). Bạn được tặng đặc quyền 15 lượt chấm Writing/Speaking AI miễn phí và ưu đãi mã HUST2026!",
                        NotificationType.SYSTEM,
                        "/dashboard"
                );
            } else {
                String pName = profile.provider() == AuthProvider.GOOGLE ? "Google (Gmail)" : "Facebook";
                notificationService.notifyUser(
                        user,
                        "Đăng nhập nhanh bằng " + pName + " thành công",
                        "Tài khoản của bạn đã sẵn sàng với 10 lượt chấm Writing/Speaking AI miễn phí trong tháng này.",
                        NotificationType.SYSTEM,
                        "/placement-test"
                );
            }
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationMs(), UserProfileResponse.from(user));
    }

    private ExternalProfile exchangeAndFetchProfile(AuthProvider provider, String code) {
        String redirectUri = callbackUri(provider);
        try {
            if (provider == AuthProvider.GOOGLE) {
                MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
                form.add("code", code);
                form.add("client_id", googleClientId);
                form.add("client_secret", googleClientSecret);
                form.add("redirect_uri", redirectUri);
                form.add("grant_type", "authorization_code");

                String tokenBody = restClient.post()
                        .uri("https://oauth2.googleapis.com/token")
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                        .body(form)
                        .retrieve()
                        .body(String.class);
                String accessToken = jsonMapper.readTree(tokenBody).path("access_token").asString();

                String userBody = restClient.get()
                        .uri("https://www.googleapis.com/oauth2/v3/userinfo")
                        .header("Authorization", "Bearer " + accessToken)
                        .retrieve()
                        .body(String.class);
                JsonNode u = jsonMapper.readTree(userBody);
                if (u.has("email_verified") && !u.path("email_verified").asBoolean(false)) {
                    throw new BadRequestException("UNVERIFIED_GOOGLE_EMAIL",
                            "Địa chỉ Gmail của bạn chưa được Google xác minh.");
                }
                return new ExternalProfile(
                        AuthProvider.GOOGLE,
                        u.path("sub").asString(),
                        u.path("email").asString(),
                        u.path("name").asString(),
                        u.path("picture").asString(null)
                );
            }

            if (provider == AuthProvider.FACEBOOK) {
                // Use POST body instead of query string so client_secret & code never appear in URLs/proxy logs
                MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
                form.add("client_id", facebookClientId);
                form.add("client_secret", facebookClientSecret);
                form.add("redirect_uri", redirectUri);
                form.add("code", code);

                String tokenBody = restClient.post()
                        .uri("https://graph.facebook.com/v21.0/oauth/access_token")
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                        .body(form)
                        .retrieve()
                        .body(String.class);
                String accessToken = jsonMapper.readTree(tokenBody).path("access_token").asString();
                if (!hasText(accessToken)) {
                    throw new BadRequestException("FACEBOOK_TOKEN_MISSING",
                            "Facebook không trả về mã xác thực hợp lệ.");
                }

                // Meta server-to-server best practice: Bearer header + HMAC-SHA256 appsecret_proof
                String appSecretProof = computeFacebookAppSecretProof(accessToken, facebookClientSecret);
                String userBody = restClient.get()
                        .uri("https://graph.facebook.com/v21.0/me?fields=id,name,email,picture.type(large)&appsecret_proof="
                                + enc(appSecretProof))
                        .header("Authorization", "Bearer " + accessToken)
                        .retrieve()
                        .body(String.class);
                JsonNode u = jsonMapper.readTree(userBody);
                String fbId = u.path("id").asString("");
                if (!hasText(fbId)) {
                    throw new BadRequestException("FACEBOOK_PROFILE_INVALID",
                            "Không thể đọc thông tin định danh từ Facebook.");
                }
                String email = u.path("email").asString("");
                if (!hasText(email)) {
                    email = "fb_" + fbId + "@facebook.local";
                }
                String pic = u.path("picture").path("data").path("url").asString(null);
                return new ExternalProfile(AuthProvider.FACEBOOK, fbId, email, u.path("name").asString(), pic);
            }

            if (provider == AuthProvider.MICROSOFT_HUST) {
                MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
                form.add("client_id", microsoftClientId);
                form.add("client_secret", microsoftClientSecret);
                form.add("code", code);
                form.add("redirect_uri", redirectUri);
                form.add("grant_type", "authorization_code");
                form.add("scope", "openid profile email User.Read");

                String tokenBody = restClient.post()
                        .uri("https://login.microsoftonline.com/" + microsoftTenantId + "/oauth2/v2.0/token")
                        .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                        .body(form)
                        .retrieve()
                        .body(String.class);
                String accessToken = jsonMapper.readTree(tokenBody).path("access_token").asString();

                String userBody = restClient.get()
                        .uri("https://graph.microsoft.com/v1.0/me")
                        .header("Authorization", "Bearer " + accessToken)
                        .retrieve()
                        .body(String.class);
                JsonNode u = jsonMapper.readTree(userBody);
                String mail = u.path("mail").asString("");
                if (!hasText(mail)) {
                    mail = u.path("userPrincipalName").asString("");
                }
                return new ExternalProfile(
                        AuthProvider.MICROSOFT_HUST,
                        u.path("id").asString(),
                        mail,
                        u.path("displayName").asString(),
                        null
                );
            }
            throw new BadRequestException("INVALID_PROVIDER", "Unsupported provider: " + provider);
        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("OAuth2 exchange failed for {}: {}", provider, ex.getMessage());
            throw new BadRequestException("OAUTH_EXCHANGE_FAILED",
                    "Không thể xác thực với " + provider + ". Vui lòng thử lại.");
        }
    }

    private String callbackUri(AuthProvider provider) {
        String base = publicBaseUrl.endsWith("/") ? publicBaseUrl.substring(0, publicBaseUrl.length() - 1) : publicBaseUrl;
        return base + "/api/v1/auth/oauth/" + provider.name().toLowerCase(Locale.ROOT) + "/callback";
    }

    private void cleanupExpiredStates() {
        Instant now = Instant.now();
        pendingStates.entrySet().removeIf(e -> e.getValue().expiresAt().isBefore(now));
    }

    private void cleanupExpiredExchangeCodes() {
        Instant now = Instant.now();
        pendingExchangeCodes.entrySet().removeIf(e -> e.getValue().expiresAt().isBefore(now));
    }

    private String generateSecureToken(int numBytes) {
        byte[] bytes = new byte[numBytes];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public static String computeFacebookAppSecretProof(String accessToken, String appSecret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(appSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal(accessToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to compute Facebook appsecret_proof", ex);
        }
    }

    private static String normalizeEmail(String raw) {
        if (raw == null) return null;
        String trimmed = raw.trim().toLowerCase(Locale.ROOT);
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static String deriveNameFromEmail(String email) {
        String local = email.contains("@") ? email.substring(0, email.indexOf('@')) : email;
        String cleaned = local.replace('.', ' ').replace('_', ' ').replace('-', ' ').trim();
        if (cleaned.isEmpty()) return "Học viên IELTS";
        return Character.toUpperCase(cleaned.charAt(0)) + cleaned.substring(1);
    }

    private static boolean hasText(String s) {
        return s != null && !s.trim().isEmpty();
    }

    private static String enc(String s) {
        return URLEncoder.encode(s != null ? s : "", StandardCharsets.UTF_8);
    }
}
