package com.hust.ielts.controller;

import com.hust.ielts.common.BaseResponse;
import java.lang.management.ManagementFactory;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@RestController
@RequestMapping("/api/v1/admin/system-health")
public class SystemHealthController {

    private final DataSource dataSource;
    private final JsonMapper jsonMapper = JsonMapper.builder().build();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(4))
            .build();

    @Value("${app.engagement.ai.url:http://127.0.0.1:8001}")
    private String engagementAiUrl;

    @Value("${app.speaking.asr.url:http://127.0.0.1:8000/transcribe}")
    private String asrTranscribeUrl;

    @Value("${app.llm.api-key:}")
    private String llmApiKey;

    @Value("${app.llm.groq-api-key:}")
    private String groqApiKey;

    @Value("${app.llm.cerebras-api-key:}")
    private String cerebrasApiKey;

    @Value("${app.llm.openrouter-api-key:}")
    private String openrouterApiKey;

    @Value("${app.llm.model:gemini-2.5-flash}")
    private String llmModel;

    public SystemHealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping
    public ResponseEntity<BaseResponse<Map<String, Object>>> getSystemHealth() {
        List<Map<String, Object>> services = new ArrayList<>();
        services.add(probeBackendJvm());
        services.add(probePostgres());
        services.add(probeEngagementAi());
        services.add(probeWhisperAsr());
        services.add(probeGeminiLlm());

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("checkedAt", LocalDateTime.now().toString());
        payload.put("services", services);
        return ResponseEntity.ok(BaseResponse.ok(payload));
    }

    private Map<String, Object> probeBackendJvm() {
        Runtime rt = Runtime.getRuntime();
        long usedMb = (rt.totalMemory() - rt.freeMemory()) / (1024 * 1024);
        long maxMb = rt.maxMemory() / (1024 * 1024);
        long uptimeSec = ManagementFactory.getRuntimeMXBean().getUptime() / 1000;
        return buildItem(
                "Core LMS Backend",
                "Spring Boot 4.1.2 / Java " + System.getProperty("java.version"),
                "UP",
                0L,
                "Uptime " + uptimeSec + "s · RAM " + usedMb + "/" + maxMb + " MB");
    }

    private Map<String, Object> probePostgres() {
        long t0 = System.nanoTime();
        try (Connection conn = dataSource.getConnection();
             PreparedStatement ps = conn.prepareStatement("SELECT 1")) {
            ps.execute();
            long ms = (System.nanoTime() - t0) / 1_000_000;
            String dbVer = conn.getMetaData().getDatabaseProductVersion();
            return buildItem("PostgreSQL Database", "Port 5432", "UP", ms, "PostgreSQL " + dbVer);
        } catch (Exception ex) {
            long ms = (System.nanoTime() - t0) / 1_000_000;
            return buildItem("PostgreSQL Database", "Port 5432", "DOWN", ms, ex.getMessage());
        }
    }

    private Map<String, Object> probeEngagementAi() {
        String url = engagementAiUrl.replaceAll("/$", "") + "/health";
        long t0 = System.nanoTime();
        try {
            HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(6))
                    .GET()
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            long ms = (System.nanoTime() - t0) / 1_000_000;
            if (res.statusCode() >= 200 && res.statusCode() < 300) {
                JsonNode root = jsonMapper.readTree(res.body());
                String model = root.path("sentiment_model").asString("active");
                boolean lexiconMode = root.path("fallback").asBoolean(false)
                        || model.toLowerCase(java.util.Locale.ROOT).contains("lexicon");
                String detail = lexiconMode
                        ? "Sẵn sàng (Lexicon Cloud tối ưu RAM · " + model + ")"
                        : "PhoBERT sẵn sàng (" + model + ")";
                return buildItem("Engagement & Sentiment AI", url, "UP", ms, detail);
            }
            return buildItem("Engagement & Sentiment AI", url, "DEGRADED", ms, "HTTP " + res.statusCode());
        } catch (Exception ex) {
            long ms = (System.nanoTime() - t0) / 1_000_000;
            // MediaPipe client-side + built-in fallback formula vẫn hoạt động độc lập
            return buildItem("Engagement & Sentiment AI", url, "DEGRADED", ms, "Chạy chế độ cục bộ trên trình duyệt (dịch vụ phụ đang ngủ)");
        }
    }

    private Map<String, Object> probeWhisperAsr() {
        String base = asrTranscribeUrl.replaceAll("/transcribe/?$", "");
        String url = base.replaceAll("/$", "") + "/health";
        long t0 = System.nanoTime();
        try {
            HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(2))
                    .GET()
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            long ms = (System.nanoTime() - t0) / 1_000_000;
            if (res.statusCode() >= 200 && res.statusCode() < 300) {
                JsonNode root = jsonMapper.readTree(res.body());
                String model = root.path("asr_model").asString("whisper-small");
                return buildItem("Whisper ASR (Speaking)", url, "UP", ms, "Mô hình cục bộ: " + model);
            }
        } catch (Exception ignored) {
            // Fall through to Groq Cloud Whisper check
        }
        if (groqApiKey != null && !groqApiKey.isBlank()) {
            return buildItem(
                    "Whisper ASR (Speaking)",
                    "Groq Cloud Whisper API",
                    "UP",
                    0L,
                    "Sẵn sàng: whisper-large-v3-turbo (Groq Cloud ASR + dự phòng Web Speech)");
        }
        long ms = (System.nanoTime() - t0) / 1_000_000;
        return buildItem("Whisper ASR (Speaking)", url, "OFFLINE", ms, "Chưa cấu hình Whisper cục bộ hoặc GROQ_API_KEY");
    }

    private Map<String, Object> probeGeminiLlm() {
        List<String> active = new ArrayList<>();
        if (groqApiKey != null && !groqApiKey.isBlank()) active.add("Groq (GPT-OSS 120B / Qwen3 / 20B)");
        if (cerebrasApiKey != null && !cerebrasApiKey.isBlank()) active.add("Cerebras (14.4k/ngày)");
        if (llmApiKey != null && !llmApiKey.isBlank()) active.add("Gemini (" + llmModel + ")");
        if (openrouterApiKey != null && !openrouterApiKey.isBlank()) active.add("OpenRouter");
        boolean configured = !active.isEmpty();
        return buildItem(
                "AI Grader LLM (5-Tab & Vocab)",
                configured ? String.join(" + ", active) : llmModel,
                configured ? "UP" : "DEGRADED",
                0L,
                configured
                        ? "Đã kích hoạt: " + String.join(", ", active) + " (tự động chuyển dự phòng khi chạm hạn mức)"
                        : "Chưa cấu hình GROQ_API_KEY / CEREBRAS_API_KEY / GEMINI_API_KEY trên máy chủ");
    }

    private static Map<String, Object> buildItem(
            String name, String endpoint, String status, long latencyMs, String detail) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("name", name);
        m.put("endpoint", endpoint);
        m.put("status", status);
        m.put("latencyMs", latencyMs);
        m.put("detail", detail);
        return m;
    }
}
