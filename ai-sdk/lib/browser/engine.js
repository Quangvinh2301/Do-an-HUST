// AUTO-GENERATED từ frontend/src/ai-engagement/browser/engine.ts — không sửa trực tiếp
import { AttentionScorer } from '../core/attentionScorer.js';
import { computeCalibration } from '../core/calibration.js';
import { DEFAULT_CONFIG } from '../core/config.js';
import { assessQuality, brightnessToQuality, extractFrameFeatures } from '../core/frameProcessor.js';
import { computeEface } from '../core/satisfaction.js';
import { BehaviorTracker } from './behaviorTracker.js';
const pctl = (xs, p) => {
    if (!xs.length)
        return 0;
    const s = [...xs].sort((a, b) => a - b);
    return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))];
};
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
export class EngagementEngine {
    constructor(opts) {
        this.listeners = {};
        this.stream = null;
        this.scorer = null;
        this.tracker = null;
        this.calibration = null;
        this.running = false;
        this.loopHandle = null;
        this.tickTimer = null;
        this.lastProcess = 0;
        this.lastTs = 0;
        this.lumaCanvas = null;
        this.lastLumaAt = 0;
        this.brightnessQ = 1;
        this.lastLuma = 128;
        this.frameCounter = 0;
        this.latencies = [];
        this.allLatencies = [];
        this.perfLog = [];
        this.windows = [];
        this.interventions = 0;
        this.startedAt = 0;
        this.fileBase = 0;
        this.visibilityHandler = null;
        this.clock = () => this.opts.sourceMode === 'file' && this.opts.cameraVideo
            ? this.fileBase + this.opts.cameraVideo.currentTime * 1000
            : Date.now();
        this.onFileEnded = () => this.emit('ended', undefined);
        this.opts = { sourceMode: 'webcam', ...opts };
        this.cfg = opts.config ?? DEFAULT_CONFIG;
    }
    on(type, cb) {
        var _a;
        const set = ((_a = this.listeners)[type] ?? (_a[type] = new Set()));
        set.add(cb);
        return () => set.delete(cb);
    }
    emit(type, payload) {
        this.listeners[type]?.forEach((cb) => {
            try {
                cb(payload);
            }
            catch (e) {
                console.error(e);
            }
        });
    }
    /** Xin quyền & mở webcam. Luồng ảnh chỉ nằm trong bộ nhớ trình duyệt. */
    async startCamera(deviceId) {
        const v = this.opts.cameraVideo;
        if (!v)
            throw new Error('Thiếu thẻ <video> cho camera');
        if (this.opts.sourceMode === 'file')
            return;
        this.stream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: deviceId
                ? { deviceId: { exact: deviceId }, width: { ideal: 640 }, height: { ideal: 480 } }
                : { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        });
        v.srcObject = this.stream;
        v.muted = true;
        v.playsInline = true;
        await v.play();
    }
    stopCamera() {
        this.stream?.getTracks().forEach((t) => t.stop());
        this.stream = null;
        if (this.opts.cameraVideo && this.opts.sourceMode !== 'file')
            this.opts.cameraVideo.srcObject = null;
    }
    get calibrationResult() {
        return this.calibration;
    }
    /** Bước kiểm tra chất lượng + hiệu chỉnh cá nhân (người học nhìn thẳng màn hình). */
    async calibrate(seconds = 5, onProgress) {
        if (!this.opts.cameraEnabled || !this.opts.landmarker) {
            throw new Error('Camera chưa bật');
        }
        const frames = [];
        const lumas = [];
        const t0 = performance.now();
        await new Promise((resolve) => {
            const step = () => {
                const elapsed = performance.now() - t0;
                const f = this.processFrame(null);
                if (f) {
                    frames.push(f);
                    lumas.push(this.lastLuma);
                    onProgress?.(Math.min(1, elapsed / (seconds * 1000)), f);
                }
                if (elapsed >= seconds * 1000)
                    resolve();
                else
                    setTimeout(step, 1000 / this.cfg.vision.targetFps);
            };
            step();
        });
        this.calibration = computeCalibration(frames, this.cfg);
        const quality = assessQuality(frames, avg(lumas));
        return { calibration: this.calibration, quality };
    }
    /** Bắt đầu theo dõi. */
    start() {
        if (this.running)
            return;
        this.running = true;
        const v = this.opts.cameraVideo;
        if (this.opts.sourceMode === 'file' && v)
            this.fileBase = Date.now() - v.currentTime * 1000;
        this.startedAt = this.clock();
        let source;
        if (this.opts.sourceMode === 'file') {
            const fixed = new BehaviorTracker({ idleMs: 1e9, forceVisible: true });
            source = (s, e) => ({ ...fixed.source(s, e), videoTimeStart: (s - this.fileBase) / 1000, videoTimeEnd: (e - this.fileBase) / 1000 });
        }
        else {
            this.tracker = new BehaviorTracker({ idleMs: this.cfg.behavior.idleSeconds[this.opts.contentType] * 1000 });
            this.tracker.start();
            this.tracker.attachVideo(this.opts.lessonVideo ?? null);
            source = this.tracker.source;
        }
        this.scorer = new AttentionScorer({
            config: this.cfg,
            cameraEnabled: this.opts.cameraEnabled && !!this.opts.landmarker,
            contentType: this.opts.contentType,
            startTime: this.startedAt,
            behaviorSource: source,
            labeler: this.opts.labeler,
        });
        if (this.opts.cameraEnabled && this.opts.landmarker)
            this.scheduleLoop();
        this.tickTimer = setInterval(() => this.tick(), 1000);
        // Khi quay lại tab: chốt ngay các giây bị bỏ lỡ
        this.visibilityHandler = () => {
            if (document.visibilityState === 'visible')
                this.tick();
        };
        document.addEventListener('visibilitychange', this.visibilityHandler);
        if (this.opts.sourceMode === 'file' && v)
            v.addEventListener('ended', this.onFileEnded);
    }
    /** Đổi video bài giảng (vd. khi component render lại). */
    attachLessonVideo(el) {
        this.opts.lessonVideo = el;
        this.tracker?.attachVideo(el);
    }
    scheduleLoop() {
        const v = this.opts.cameraVideo;
        const loop = () => {
            if (!this.running)
                return;
            this.processFrame(this.scorer);
            if (v && 'requestVideoFrameCallback' in v) {
                this.loopHandle = v.requestVideoFrameCallback(loop);
            }
            else {
                this.loopHandle = requestAnimationFrame(loop);
            }
        };
        loop();
    }
    measureLuma(v) {
        const now = performance.now();
        if (now - this.lastLumaAt < 1000)
            return;
        this.lastLumaAt = now;
        if (!this.lumaCanvas) {
            this.lumaCanvas = document.createElement('canvas');
            this.lumaCanvas.width = 32;
            this.lumaCanvas.height = 24;
        }
        const ctx = this.lumaCanvas.getContext('2d', { willReadFrequently: true });
        if (!ctx)
            return;
        ctx.drawImage(v, 0, 0, 32, 24);
        const d = ctx.getImageData(0, 0, 32, 24).data;
        let sum = 0;
        for (let i = 0; i < d.length; i += 4)
            sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        ctx.clearRect(0, 0, 32, 24); // xoá ảnh tạm ngay sau khi tính độ sáng
        this.lastLuma = sum / (d.length / 4);
        this.brightnessQ = brightnessToQuality(this.lastLuma);
    }
    /** Xử lý 1 khung hình (có giới hạn FPS). Trả về đặc trưng hoặc null nếu bỏ qua. */
    processFrame(scorer) {
        const v = this.opts.cameraVideo;
        const lm = this.opts.landmarker;
        if (!v || !lm || v.readyState < 2 || !v.videoWidth)
            return null;
        const nowPerf = performance.now();
        if (nowPerf - this.lastProcess < 1000 / this.cfg.vision.targetFps - 2)
            return null;
        this.lastProcess = nowPerf;
        const ts = Math.max(this.lastTs + 1, Math.round(nowPerf));
        this.lastTs = ts;
        let result = null;
        const t1 = performance.now();
        try {
            result = lm.detectForVideo(v, ts);
        }
        catch (e) {
            this.emit('error', e);
            return null;
        }
        const latency = performance.now() - t1;
        this.measureLuma(v);
        const f = extractFrameFeatures(result, { width: v.videoWidth, height: v.videoHeight }, this.calibration, this.cfg, this.clock(), this.brightnessQ);
        f.latencyMs = latency;
        if (this.listeners.landmarks?.size) {
            this.emit('landmarks', { points: result?.faceLandmarks?.[0] ?? null, width: v.videoWidth, height: v.videoHeight, rawPose: f.rawPose ?? null });
        }
        result = null; // không giữ lại kết quả thô (landmarks) sau khi đã trích xuất
        this.frameCounter++;
        this.latencies.push(latency);
        scorer?.addFrame(f);
        this.emit('frame', f);
        return f;
    }
    tick() {
        if (!this.scorer)
            return;
        this.tracker?.resyncVideo();
        const r = this.scorer.tick(this.clock());
        for (const s of r.seconds)
            this.emit('second', s);
        for (const w of r.windows) {
            this.windows.push(w);
            this.emit('window', w);
        }
        this.emit('state', { rolling: r.rolling, level: r.level, lowStreakSeconds: r.lowStreakSeconds });
        if (r.trigger) {
            this.interventions++;
            this.emit('intervention', { mode: this.cfg.intervention[this.opts.contentType], rolling: r.rolling });
        }
        // hiệu năng
        if (this.opts.cameraEnabled && this.latencies.length) {
            const lat = avg(this.latencies);
            const p = {
                t: Date.now(),
                fps: this.frameCounter,
                latencyMs: Math.round(lat * 100) / 100,
                latencyP95: Math.round(pctl(this.latencies, 95) * 100) / 100,
                capacityFps: lat > 0 ? Math.round((1000 / lat) * 10) / 10 : 0,
                heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
            };
            this.allLatencies.push(...this.latencies);
            if (this.allLatencies.length > 20000)
                this.allLatencies.splice(0, this.allLatencies.length - 20000);
            this.perfLog.push(p);
            this.emit('perf', p);
        }
        this.frameCounter = 0;
        this.latencies = [];
    }
    setQuizActive(active) {
        this.scorer?.setQuizActive(active);
    }
    interventionHandled() {
        this.scorer?.interventionHandled(this.clock());
    }
    getWindows() {
        return [...this.windows];
    }
    getPerfLog() {
        return [...this.perfLog];
    }
    /** Dừng theo dõi, giải phóng camera và trả về tổng kết phiên. */
    stop() {
        if (this.running) {
            this.running = false;
            const v = this.opts.cameraVideo;
            if (this.loopHandle != null) {
                if (v && 'cancelVideoFrameCallback' in v)
                    v.cancelVideoFrameCallback(this.loopHandle);
                cancelAnimationFrame(this.loopHandle);
            }
            if (this.tickTimer)
                clearInterval(this.tickTimer);
            if (this.visibilityHandler)
                document.removeEventListener('visibilitychange', this.visibilityHandler);
            this.opts.cameraVideo?.removeEventListener('ended', this.onFileEnded);
            const rest = this.scorer?.flush(this.clock()) ?? [];
            for (const w of rest) {
                this.windows.push(w);
                this.emit('window', w);
            }
            this.tracker?.stop();
        }
        this.stopCamera();
        const fpsVals = this.perfLog.map((p) => p.fps).filter((x) => x > 0);
        return {
            windows: [...this.windows],
            avgAscore: this.windows.length ? avg(this.windows.map((w) => w.ascore)) : null,
            eface: computeEface(this.windows),
            durationSec: Math.round((this.clock() - this.startedAt) / 1000),
            interventions: this.interventions,
            avgFps: fpsVals.length ? avg(fpsVals) : null,
            avgLatencyMs: this.allLatencies.length ? avg(this.allLatencies) : null,
            p95LatencyMs: this.allLatencies.length ? pctl(this.allLatencies, 95) : null,
            calibration: this.calibration,
            configVersion: this.cfg.version,
        };
    }
}
/** Xuất CSV (dùng cho thực nghiệm). */
export function windowsToCSV(windows, extra = {}) {
    const cols = [
        'index', 'startedAt', 'endedAt', 'videoTimeStart', 'videoTimeEnd', 'sPose', 'sEye', 'sBehavior', 'ascore', 'level',
        'mode', 'facePresentRatio', 'perclos', 'offScreenRatio', 'yawMean', 'pitchMean', 'blinkCount', 'hiddenSeconds',
        'idleSeconds', 'tabSwitches', 'valenceMean', 'frames', 'fps', 'quality', 'quizActive', 'label', 'scenario',
    ];
    const extraKeys = Object.keys(extra);
    const esc = (v) => (v == null ? '' : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
    const lines = [[...extraKeys, ...cols].join(',')];
    for (const w of windows)
        lines.push([...extraKeys.map((k) => esc(extra[k])), ...cols.map((c) => esc(w[c]))].join(','));
    return lines.join('\n');
}
export function perfToCSV(perf) {
    const lines = ['t,fps,latencyMs,latencyP95,capacityFps,heapMB'];
    for (const p of perf)
        lines.push([p.t, p.fps, p.latencyMs, p.latencyP95, p.capacityFps, p.heapMB ?? ''].join(','));
    return lines.join('\n');
}
