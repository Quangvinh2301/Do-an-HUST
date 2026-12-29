package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import com.hust.ielts.exception.BadRequestException;
import com.hust.ielts.exception.ResourceNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/media")
public class MediaController {

    private static final Map<String, Set<String>> ALLOWED_BY_CATEGORY = Map.of(
            "avatars", Set.of("png", "jpg", "jpeg", "webp"),
            "audio", Set.of("mp3", "wav", "m4a", "ogg", "webm"),
            "documents", Set.of("pdf")
    );

    private static final Map<String, String> CONTENT_TYPES = Map.ofEntries(
            Map.entry("png", "image/png"),
            Map.entry("jpg", "image/jpeg"),
            Map.entry("jpeg", "image/jpeg"),
            Map.entry("webp", "image/webp"),
            Map.entry("mp3", "audio/mpeg"),
            Map.entry("wav", "audio/wav"),
            Map.entry("m4a", "audio/mp4"),
            Map.entry("ogg", "audio/ogg"),
            Map.entry("webm", "audio/webm"),
            Map.entry("pdf", "application/pdf")
    );

    private final Path uploadRoot;
    private final long maxFileSizeBytes;
    private final String publicBaseUrl;

    public MediaController(
            @Value("${app.media.upload-dir:./data/uploads}") String uploadDir,
            @Value("${app.media.max-file-size-bytes:26214400}") long maxFileSizeBytes,
            @Value("${app.oauth.public-base-url:}") String publicBaseUrl) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.maxFileSizeBytes = maxFileSizeBytes;
        this.publicBaseUrl = publicBaseUrl != null ? publicBaseUrl.trim().replaceAll("/+$", "") : "";
    }

    public record MediaUploadResponse(
            String url,
            String category,
            String filename,
            String contentType,
            long sizeBytes
    ) {}

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BaseResponse<MediaUploadResponse>> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "category", defaultValue = "avatars") String rawCategory,
            @AuthenticationPrincipal UserDetails principal) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("FILE_REQUIRED", "Vui lòng chọn tệp cần tải lên");
        }
        String category = rawCategory.trim().toLowerCase(Locale.ROOT);
        Set<String> allowedExts = ALLOWED_BY_CATEGORY.get(category);
        if (allowedExts == null) {
            throw new BadRequestException("INVALID_CATEGORY", "Danh mục tệp phải là avatars, audio hoặc documents");
        }
        long maxBytes = "avatars".equals(category) ? Math.min(maxFileSizeBytes, 5 * 1024 * 1024L) : maxFileSizeBytes;
        if (file.getSize() > maxBytes) {
            throw new BadRequestException("FILE_TOO_LARGE",
                    "Dung lượng tệp vượt quá giới hạn cho phép (" + (maxBytes / (1024 * 1024)) + "MB)");
        }

        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "";
        String ext = originalName.contains(".")
                ? originalName.substring(originalName.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)
                : "";
        if (!allowedExts.contains(ext)) {
            throw new BadRequestException("UNSUPPORTED_EXTENSION",
                    "Định dạng tệp không hợp lệ. Chấp nhận: " + String.join(", ", allowedExts));
        }

        String safeFilename = UUID.randomUUID() + "." + ext;
        Path categoryDir = uploadRoot.resolve(category).normalize();
        if (!categoryDir.startsWith(uploadRoot)) {
            throw new BadRequestException("INVALID_PATH", "Đường dẫn không hợp lệ");
        }
        Path destination = categoryDir.resolve(safeFilename).normalize();
        try {
            Files.createDirectories(categoryDir);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, destination, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new BadRequestException("UPLOAD_FAILED", "Không thể lưu tệp: " + ex.getMessage());
        }

        String relativeUrl = "/api/v1/media/" + category + "/" + safeFilename;
        String url = (!publicBaseUrl.isBlank() && !publicBaseUrl.contains("localhost"))
                ? publicBaseUrl + relativeUrl
                : relativeUrl;
        String mime = CONTENT_TYPES.getOrDefault(ext, MediaType.APPLICATION_OCTET_STREAM_VALUE);
        return ResponseEntity.ok(BaseResponse.ok(
                new MediaUploadResponse(url, category, safeFilename, mime, file.getSize()),
                "Tải tệp lên thành công"));
    }

    @GetMapping("/{category}/{filename:.+}")
    public ResponseEntity<Resource> serve(
            @PathVariable String category,
            @PathVariable String filename) {
        String cleanCat = category.trim().toLowerCase(Locale.ROOT);
        if (!ALLOWED_BY_CATEGORY.containsKey(cleanCat)) {
            throw new ResourceNotFoundException("Media category not found");
        }
        if (filename.contains("..") || filename.contains("/") || filename.contains("\\")) {
            throw new BadRequestException("INVALID_FILENAME", "Tên tệp không hợp lệ");
        }
        Path target = uploadRoot.resolve(cleanCat).resolve(filename).normalize();
        if (!target.startsWith(uploadRoot) || !Files.exists(target)) {
            throw new ResourceNotFoundException("Media file not found");
        }

        try {
            Resource resource = new UrlResource(target.toUri());
            String ext = filename.contains(".")
                    ? filename.substring(filename.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)
                    : "";
            String contentType = CONTENT_TYPES.getOrDefault(ext, MediaType.APPLICATION_OCTET_STREAM_VALUE);
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .cacheControl(CacheControl.maxAge(java.time.Duration.ofDays(7)).cachePublic())
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                    .body(resource);
        } catch (IOException ex) {
            throw new ResourceNotFoundException("Unable to read media file");
        }
    }
}
