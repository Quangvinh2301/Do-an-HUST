package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.dto.response.AuthResponse;
import com.hust.ielts.enums.AuthProvider;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.service.OAuthService;
import com.hust.ielts.service.OAuthService.EduOtpRequestResult;
import com.hust.ielts.service.OAuthService.ProviderStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/v1/auth/oauth")
@RequiredArgsConstructor
public class OAuthController {

    private final OAuthService oauthService;

    public record DemoOAuthLoginRequest(
            @NotNull AuthProvider provider,
            @NotBlank @Email String email,
            String fullName
    ) {}

    public record EduOtpSendRequest(
            @NotBlank @Email String email,
            String fullName
    ) {}

    public record EduOtpVerifyRequest(
            @NotBlank @Email String email,
            @NotBlank String code,
            String fullName
    ) {}

    public record ExchangeCodeRequest(
            @NotBlank String code
    ) {}

    @GetMapping("/providers")
    public ResponseEntity<BaseResponse<List<ProviderStatus>>> providers() {
        return ResponseEntity.ok(BaseResponse.ok(oauthService.listProviders()));
    }

    @GetMapping("/{provider}/authorize")
    public ResponseEntity<Void> authorize(@PathVariable String provider) {
        AuthProvider p = parseProvider(provider);
        String url = oauthService.buildAuthorizeUrl(p);
        return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(url)).build();
    }

    @GetMapping("/{provider}/callback")
    public ResponseEntity<Void> callback(
            @PathVariable String provider,
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String error,
            @RequestParam(name = "error_description", required = false) String errorDescription) {
        String baseCallback = oauthService.getFrontendCallbackUrl();
        if (error != null && !error.isBlank()) {
            String msg = errorDescription != null && !errorDescription.isBlank() ? errorDescription : error;
            return ResponseEntity.status(HttpStatus.FOUND)
                    .location(URI.create(baseCallback + "#error=" + enc(msg)))
                    .build();
        }
        try {
            AuthProvider p = parseProvider(provider);
            AuthResponse auth = oauthService.handleCallback(p, code, state);
            String exchangeCode = oauthService.issueExchangeCode(auth);
            return ResponseEntity.status(HttpStatus.FOUND)
                    .location(URI.create(baseCallback + "#code=" + enc(exchangeCode)
                            + "&provider=" + enc(p.name())))
                    .build();
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.FOUND)
                    .location(URI.create(baseCallback + "#error=" + enc(ex.getMessage())))
                    .build();
        }
    }

    @PostMapping("/exchange")
    public ResponseEntity<BaseResponse<AuthResponse>> exchangeCode(@Valid @RequestBody ExchangeCodeRequest req) {
        AuthResponse auth = oauthService.redeemExchangeCode(req.code());
        return ResponseEntity.ok(BaseResponse.ok(auth, "Đăng nhập OAuth2 thành công"));
    }

    @PostMapping("/demo")
    public ResponseEntity<BaseResponse<AuthResponse>> demoLogin(@Valid @RequestBody DemoOAuthLoginRequest req) {
        AuthResponse auth = oauthService.demoLogin(req.provider(), req.email(), req.fullName());
        return ResponseEntity.ok(BaseResponse.ok(auth, "Đăng nhập thành công qua " + req.provider()));
    }

    @PostMapping("/edu-otp/request")
    public ResponseEntity<BaseResponse<EduOtpRequestResult>> requestEduOtp(@Valid @RequestBody EduOtpSendRequest req) {
        EduOtpRequestResult res = oauthService.requestEduOtp(req.email(), req.fullName());
        return ResponseEntity.ok(BaseResponse.ok(res, res.message()));
    }

    @PostMapping("/edu-otp/verify")
    public ResponseEntity<BaseResponse<AuthResponse>> verifyEduOtp(@Valid @RequestBody EduOtpVerifyRequest req) {
        AuthResponse auth = oauthService.verifyEduOtp(req.email(), req.code(), req.fullName());
        return ResponseEntity.ok(BaseResponse.ok(auth, "Xác thực Office 365 Sinh viên (.edu) thành công"));
    }

    private static AuthProvider parseProvider(String raw) {
        if (raw == null) {
            throw new BadRequestException("INVALID_PROVIDER", "Provider không hợp lệ");
        }
        return switch (raw.trim().toLowerCase(Locale.ROOT)) {
            case "google" -> AuthProvider.GOOGLE;
            case "facebook" -> AuthProvider.FACEBOOK;
            case "microsoft", "microsoft_hust", "office365", "hust" -> AuthProvider.MICROSOFT_HUST;
            default -> throw new BadRequestException("INVALID_PROVIDER", "Nhà cung cấp không được hỗ trợ: " + raw);
        };
    }

    private static String enc(String val) {
        return URLEncoder.encode(val != null ? val : "", StandardCharsets.UTF_8);
    }
}
