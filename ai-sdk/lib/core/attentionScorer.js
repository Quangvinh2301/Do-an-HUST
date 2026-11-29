// AUTO-GENERATED từ frontend/src/ai-engagement/core/attentionScorer.ts — không sửa trực tiếp
import { classifyAttention, DEFAULT_CONFIG } from './config.js';
import { distribution } from './expression.js';
import { poseScore } from './headPose.js';
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const meanOrNull = (xs) => (xs.length ? mean(xs) : null);
const round = (x, d = 4) => (x == null ? null : Math.round(x * 10 ** d) / 10 ** d);
export class AttentionScorer {
    constructor(opts) {
        this.nextSecond = 0;
        this.buckets = new Map();
        this.closureStart = null;
        this.lastClosedT = null;
        this.blinkTimes = [];
        this.history = [];
        this.pending = [];
        this.windowIndex = 0;
        this.lowStreak = 0;
        this.cooldownUntil = 0;
        this.quizActive = false;
        this.lastRolling = 100;
        this.opts = opts;
        this.cfg = opts.config ?? DEFAULT_CONFIG;
    }
    get cameraEnabled() {
        return this.opts.cameraEnabled;
    }
    setCameraEnabled(v) {
        this.opts.cameraEnabled = v;
    }
    setQuizActive(active) {
        this.quizActive = active;
    }
    /** Gọi khi người học đã trả lời xong Mini Quiz → bắt đầu thời gian chờ. */
    interventionHandled(now) {
        this.quizActive = false;
        this.lowStreak = 0;
        this.history = [];
        this.cooldownUntil = now + this.cfg.interventionCooldownSeconds * 1000;
    }
    addFrame(f) {
        const idx = Math.floor((f.t - this.opts.startTime) / 1000);
        if (idx < this.nextSecond)
            return; // khung đến trễ sau khi giây đã chốt
        let drowsy = false;
        if (f.facePresent && f.eyesClosed) {
            if (this.closureStart == null)
                this.closureStart = f.t;
            this.lastClosedT = f.t;
            drowsy = f.t - this.closureStart > this.cfg.eye.blinkMaxMs;
        }
        else {
            if (this.closureStart != null && f.facePresent) {
                const dur = (this.lastClosedT ?? this.closureStart) - this.closureStart;
                if (dur <= this.cfg.eye.blinkMaxMs)
                    this.blinkTimes.push(f.t);
            }
            this.closureStart = null;
            this.lastClosedT = null;
        }
        const pScore = f.facePresent && f.pose ? poseScore(f.pose, this.cfg.pose) : 0;
        const open = f.facePresent && !drowsy ? 1 : 0;
        const arr = this.buckets.get(idx) ?? [];
        arr.push({ ...f, drowsy, pScore, poseTerm: pScore * open, eyeTerm: pScore > 0 ? open : 0 });
        this.buckets.set(idx, arr);
    }
    /** Chốt mọi giây đã kết thúc trước `now`. An toàn khi bị gọi trễ (tab ẩn làm timer bị bóp). */
    tick(now) {
        const out = {
            seconds: [],
            windows: [],
            rolling: this.lastRolling,
            level: classifyAttention(this.lastRolling, this.cfg),
            lowStreakSeconds: this.lowStreak,
            trigger: false,
        };
        while (this.opts.startTime + (this.nextSecond + 1) * 1000 <= now) {
            const rec = this.processSecond(this.nextSecond);
            this.nextSecond += 1;
            out.seconds.push(rec.score);
            if (rec.trigger)
                out.trigger = true;
            this.pending.push(rec.record);
            if (this.pending.length >= this.cfg.windowSeconds) {
                out.windows.push(this.buildWindow(this.pending));
                this.pending = [];
            }
        }
        out.rolling = this.lastRolling;
        out.level = classifyAttention(this.lastRolling, this.cfg);
        out.lowStreakSeconds = this.lowStreak;
        return out;
    }
    /** Kết thúc phiên: chốt nốt các giây và cửa sổ dở dang (≥ 3 giây). */
    flush(now) {
        const res = this.tick(now);
        const windows = [...res.windows];
        if (this.pending.length >= 3)
            windows.push(this.buildWindow(this.pending));
        this.pending = [];
        return windows;
    }
    combine(sPose, sEye, sBehavior, quality) {
        if (sPose == null || sEye == null)
            return 100 * sBehavior;
        const w = this.cfg.weights;
        const q = Math.min(1, (quality ?? 1) / this.cfg.vision.minQualityForFullWeight);
        const wp = w.pose * q;
        const we = w.eye * q;
        const total = wp + we + w.behavior;
        return (100 * (wp * sPose + we * sEye + w.behavior * sBehavior)) / total;
    }
    behaviorScore(b) {
        const { unfocusedFactor, idleFactor } = this.cfg.behavior;
        // thời gian vừa hiển thị vừa có focus → 1; hiển thị nhưng mất focus → α; tab ẩn → 0
        const focused = Math.min(b.focusedRatio, b.visibleRatio);
        const visibleUnfocused = b.visibleRatio - focused;
        return (focused + visibleUnfocused * unfocusedFactor) * (b.active ? 1 : idleFactor);
    }
    processSecond(idx) {
        const t = this.opts.startTime + idx * 1000;
        const frames = this.buckets.get(idx) ?? [];
        this.buckets.delete(idx);
        const behavior = this.opts.behaviorSource(t, t + 1000);
        const sBehavior = this.behaviorScore(behavior);
        let sPose = null;
        let sEye = null;
        let quality = null;
        if (this.opts.cameraEnabled && frames.length > 0) {
            sPose = mean(frames.map((f) => f.poseTerm));
            sEye = mean(frames.map((f) => f.eyeTerm));
            quality = mean(frames.map((f) => f.quality));
        }
        const ascore = this.combine(sPose, sEye, sBehavior, quality);
        this.history.push(ascore);
        if (this.history.length > this.cfg.rollingSeconds)
            this.history.shift();
        const rolling = mean(this.history);
        this.lastRolling = rolling;
        let trigger = false;
        const mode = this.cfg.intervention[this.opts.contentType];
        const inCooldown = t < this.cooldownUntil;
        if (rolling < this.cfg.thresholds.low && !this.quizActive && !inCooldown) {
            this.lowStreak += 1;
        }
        else {
            this.lowStreak = 0;
        }
        if (mode !== 'none' && this.lowStreak >= this.cfg.lowStreakSecondsToTrigger) {
            trigger = true;
            this.lowStreak = 0;
            // chặn kích hoạt lặp trong lúc chờ người học phản hồi
            this.cooldownUntil = t + 1000 + this.cfg.interventionCooldownSeconds * 1000;
        }
        const score = {
            t,
            sPose,
            sEye,
            sBehavior,
            ascore,
            rolling,
            quality,
            frames: frames.length,
            videoTime: behavior.videoTimeEnd,
        };
        return { score, trigger, record: { score, frames, behavior, quiz: this.quizActive } };
    }
    buildWindow(secs) {
        const start = secs[0].score.t;
        const end = secs[secs.length - 1].score.t + 1000;
        const visual = secs.filter((s) => s.score.sPose != null);
        const frames = secs.flatMap((s) => s.frames);
        const face = frames.filter((f) => f.facePresent);
        const ascore = mean(secs.map((s) => s.score.ascore));
        const visibleSeconds = secs.reduce((a, s) => a + s.behavior.visibleRatio, 0);
        const label = this.opts.labeler?.(start, end) ?? null;
        const w = {
            index: this.windowIndex++,
            startedAt: start,
            endedAt: end,
            videoTimeStart: secs.find((s) => s.behavior.videoTimeStart != null)?.behavior.videoTimeStart ?? null,
            videoTimeEnd: [...secs].reverse().find((s) => s.behavior.videoTimeEnd != null)?.behavior.videoTimeEnd ?? null,
            sPose: round(meanOrNull(visual.map((s) => s.score.sPose))),
            sEye: round(meanOrNull(visual.map((s) => s.score.sEye))),
            sBehavior: round(mean(secs.map((s) => s.score.sBehavior))),
            ascore: round(ascore, 2),
            level: classifyAttention(ascore, this.cfg),
            mode: visual.length * 2 >= secs.length ? 'multimodal' : 'behavior-only',
            facePresentRatio: frames.length ? round(face.length / frames.length) : null,
            perclos: face.length ? round(face.filter((f) => f.drowsy).length / face.length) : null,
            offScreenRatio: frames.length ? round(frames.filter((f) => f.pScore < 0.5).length / frames.length) : null,
            yawMean: round(meanOrNull(face.map((f) => f.pose.yaw)), 2),
            pitchMean: round(meanOrNull(face.map((f) => f.pose.pitch)), 2),
            blinkCount: this.blinkTimes.filter((x) => x >= start && x < end).length,
            hiddenSeconds: round(secs.reduce((a, s) => a + (1 - s.behavior.visibleRatio), 0), 2),
            idleSeconds: secs.filter((s) => !s.behavior.active).length,
            tabSwitches: secs.reduce((a, s) => a + s.behavior.tabSwitches, 0),
            valenceMean: round(meanOrNull(face.filter((f) => f.valence != null).map((f) => f.valence))),
            expression: distribution(face.map((f) => f.expression).filter(Boolean)),
            frames: frames.length,
            fps: round(visibleSeconds > 0 ? frames.length / visibleSeconds : 0, 2),
            quality: round(meanOrNull(visual.map((s) => s.score.quality))),
            quizActive: secs.some((s) => s.quiz),
        };
        if (label) {
            w.label = label.label;
            if (label.scenario)
                w.scenario = label.scenario;
        }
        this.blinkTimes = this.blinkTimes.filter((x) => x >= end);
        return w;
    }
}
