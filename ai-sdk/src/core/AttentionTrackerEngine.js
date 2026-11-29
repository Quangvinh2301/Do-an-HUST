/**
 * MediaPipe FaceLandmarker + 52 Face Blendshapes Affective & Attention Tracker SDK
 */
import { FaceLandmarker, FilesetResolver } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm";

const LEFT_EYE = [33, 160, 158, 133, 153, 144];
const RIGHT_EYE = [362, 385, 387, 263, 373, 380];

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function computeEAR(landmarks, idx) {
  const v1 = dist(landmarks[idx[1]], landmarks[idx[5]]);
  const v2 = dist(landmarks[idx[2]], landmarks[idx[4]]);
  const h = dist(landmarks[idx[0]], landmarks[idx[3]]);
  return h > 1e-5 ? (v1 + v2) / (2.0 * h) : 0.28;
}

function estimatePose(landmarks) {
  const nose = landmarks[1];
  const leftCheek = landmarks[234];
  const rightCheek = landmarks[454];
  const forehead = landmarks[10];
  const chin = landmarks[152];

  const midX = (leftCheek.x + rightCheek.x) / 2;
  const faceW = Math.max(1e-4, Math.abs(rightCheek.x - leftCheek.x));
  const yaw = ((nose.x - midX) / faceW) * 90;

  const midY = (forehead.y + chin.y) / 2;
  const faceH = Math.max(1e-4, Math.abs(chin.y - forehead.y));
  const pitch = -((nose.y - midY) / faceH) * 80;
  return { yaw, pitch };
}

function extractAndClassifyAffect(results, ear, yaw, pitch) {
  const map = {};
  if (results.faceBlendshapes && results.faceBlendshapes.length > 0) {
    for (const c of results.faceBlendshapes[0].categories) {
      map[c.categoryName] = c.score;
    }
  }
  const g = (k) => map[k] || 0;
  const f = {
    ear: Number(ear.toFixed(4)),
    abs_yaw: Number(Math.abs(yaw).toFixed(2)),
    pitch: Number(pitch.toFixed(2)),
    eye_blink: Number(((g("eyeBlinkLeft") + g("eyeBlinkRight")) / 2).toFixed(4)),
    eye_squint: Number(((g("eyeSquintLeft") + g("eyeSquintRight")) / 2).toFixed(4)),
    eye_look_away: Number(Math.max(g("eyeLookOutLeft"), g("eyeLookOutRight"), g("eyeLookDownLeft"), g("eyeLookDownRight")).toFixed(4)),
    jaw_open: Number(g("jawOpen").toFixed(4)),
    brow_down: Number(((g("browDownLeft") + g("browDownRight")) / 2).toFixed(4)),
    brow_inner_up: Number(g("browInnerUp").toFixed(4)),
    mouth_smile: Number(((g("mouthSmileLeft") + g("mouthSmileRight")) / 2).toFixed(4)),
    mouth_frown: Number(((g("mouthFrownLeft") + g("mouthFrownRight")) / 2).toFixed(4)),
    mouth_press: Number(((g("mouthPressLeft") + g("mouthPressRight")) / 2).toFixed(4)),
    nose_sneer: Number(((g("noseSneerLeft") + g("noseSneerRight")) / 2).toFixed(4)),
    cheek_squint: Number(((g("cheekSquintLeft") + g("cheekSquintRight")) / 2).toFixed(4)),
  };

  const scores = {
    ENGAGED:  1.15 + (f.ear > 0.23 ? 0.45 : 0) - f.abs_yaw * 0.03 - f.eye_blink * 0.8 - f.jaw_open * 1.2 - f.brow_down * 0.7,
    HAPPY:    f.mouth_smile * 2.5 + f.cheek_squint * 0.9 - f.brow_down * 0.8,
    BORED:    (f.abs_yaw > 15 ? (f.abs_yaw - 12) * 0.05 : 0) + f.eye_look_away * 1.9 + f.mouth_frown * 1.6 + (f.jaw_open > 0.12 && f.jaw_open < 0.35 ? 0.45 : 0),
    DROWSY:   (f.ear < 0.21 ? (0.25 - f.ear) * 8.5 : 0) + f.eye_blink * 1.7 + f.jaw_open * 2.3 + (f.pitch < -10 ? 0.65 : 0),
    CONFUSED: f.brow_inner_up * 1.9 + f.brow_down * 1.2 + f.eye_squint * 1.0 + f.mouth_press * 1.0 - f.nose_sneer * 0.8,
    ANGRY:    f.brow_down * 2.1 + f.nose_sneer * 2.0 + f.mouth_press * 1.6 + f.mouth_frown * 1.1 - f.brow_inner_up * 1.1,
  };

  let best = "ENGAGED", bestVal = -999;
  for (const [k, v] of Object.entries(scores)) {
    if (v > bestVal) { bestVal = v; best = k; }
  }
  const meta = {
    ENGAGED:  { labelVi: "Tập trung / Bình thường", valence: 0.78 },
    HAPPY:    { labelVi: "Vui vẻ / Hứng thú",       valence: 0.94 },
    BORED:    { labelVi: "Chán nản / Lơ đãng",      valence: 0.30 },
    DROWSY:   { labelVi: "Buồn ngủ / Mệt mỏi",     valence: 0.22 },
    CONFUSED: { labelVi: "Bối rối / Căng thẳng",   valence: 0.42 },
    ANGRY:    { labelVi: "Cáu giận / Khó chịu",     valence: 0.18 },
  };
  return { state: best, labelVi: meta[best].labelVi, valence: meta[best].valence, features: f };
}

export class AttentionTrackerEngine {
  constructor(opts = {}) {
    this.apiBaseUrl = opts.apiBaseUrl || "http://localhost:8001/api/v1";
    this.apiKey = opts.apiKey || "dev-ielts-ai-secret-2026";
    this.userId = opts.userId || "student_demo_01";
    this.lessonId = opts.lessonId || "ielts_reading_rooftop_01";
    this.onTelemetryUpdate = opts.onTelemetryUpdate || (() => {});
    this.onDistractionAlert = opts.onDistractionAlert || (() => {});
    this.onWindowSynced = opts.onWindowSynced || (() => {});

    this.landmarker = null;
    this.videoEl = null;
    this.running = false;
    this.rafId = null;
    this.syncTimer = null;
    this.sessionId = `sess_${Date.now()}`;
    this.startTime = Date.now();
    this.windowStart = Date.now();
    this.windowScores = [];
    this.awayStart = null;
    this.alertTriggeredForStreak = false;
    this.currentSection = "Đọc đoạn A-C";

    this.resetAnalytics();
  }

  resetAnalytics() {
    this.startTime = Date.now();
    this.allScores = [];
    this.valenceSum = 0;
    this.away30sCount = 0;
    this.distractionEvents = { lookAway: 0, lookDown: 0, drowsyYawn: 0 };
    this._lastEventTs = { lookAway: 0, lookDown: 0, drowsyYawn: 0 };
    this.emotionCounts = { ENGAGED: 0, HAPPY: 0, BORED: 0, DROWSY: 0, CONFUSED: 0, ANGRY: 0 };
    this.sectionBuckets = {
      "Đọc đoạn A-C": [],
      "Làm Q1-4 (T/F/NG)": [],
      "Đọc đoạn D-F": [],
      "Làm Q5-7 (MCQ)": [],
    };
    this.timeline = [];
    this._lastTimelineTs = 0;
  }

  setCurrentSection(sec) {
    if (this.sectionBuckets[sec]) {
      this.currentSection = sec;
    }
  }

  async init() {
    if (this.landmarker) return;
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );
    this.landmarker = await FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath:
          "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        delegate: "GPU",
      },
      outputFaceBlendshapes: true,
      runningMode: "VIDEO",
      numFaces: 1,
    });
  }

  async start(videoEl) {
    await this.init();
    this.videoEl = videoEl;
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: "user" },
      audio: false,
    });
    this.videoEl.srcObject = stream;
    await this.videoEl.play();
    this.running = true;
    this.windowStart = Date.now();
    this.resetAnalytics();

    const loop = () => {
      if (!this.running) return;
      this.processFrame();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
    this.syncTimer = setInterval(() => this.flushWindow(), 10000);
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.syncTimer) clearInterval(this.syncTimer);
    if (this.videoEl && this.videoEl.srcObject) {
      this.videoEl.srcObject.getTracks().forEach((t) => t.stop());
    }
  }

  processFrame() {
    if (!this.landmarker || !this.videoEl || this.videoEl.readyState < 2) return;
    const now = performance.now();
    const results = this.landmarker.detectForVideo(this.videoEl, now);
    const ts = Date.now();

    let instantScore = 0;
    let poseScore = 0;
    let eyeScore = 0;
    let behaviorScore = document.hidden ? 0 : 100;
    let yaw = 0, pitch = 0, ear = 0;
    let currentLandmarks = null;
    let affect = { state: "BORED", labelVi: "Rời khỏi khung hình", valence: 0.30, features: null };

    if (results.faceLandmarks && results.faceLandmarks.length > 0) {
      const lm = results.faceLandmarks[0];
      currentLandmarks = lm;
      const pose = estimatePose(lm);
      yaw = pose.yaw;
      pitch = pose.pitch;
      ear = (computeEAR(lm, LEFT_EYE) + computeEAR(lm, RIGHT_EYE)) / 2;

      poseScore = Math.max(0, Math.min(100, 100 - Math.max(0, Math.abs(yaw) - 10) * 2.5 - Math.max(0, Math.abs(pitch) - 12) * 2.2));
      eyeScore = ear < 0.18 ? 25 : ear < 0.22 ? 65 : 100;
      instantScore = Math.round(0.45 * poseScore + 0.35 * eyeScore + 0.20 * behaviorScore);

      affect = extractAndClassifyAffect(results, ear, yaw, pitch);

      // Ghi nhận sự kiện mất tập trung (cooldown 6 giây/lần)
      if (Math.abs(yaw) > 18 && ts - this._lastEventTs.lookAway > 6000) {
        this.distractionEvents.lookAway += 1;
        this._lastEventTs.lookAway = ts;
      }
      if (pitch < -14 && ts - this._lastEventTs.lookDown > 6000) {
        this.distractionEvents.lookDown += 1;
        this._lastEventTs.lookDown = ts;
      }
      if ((affect.state === "DROWSY" || ear < 0.17) && ts - this._lastEventTs.drowsyYawn > 6000) {
        this.distractionEvents.drowsyYawn += 1;
        this._lastEventTs.drowsyYawn = ts;
      }
    } else {
      instantScore = 15;
      if (ts - this._lastEventTs.lookAway > 6000) {
        this.distractionEvents.lookAway += 1;
        this._lastEventTs.lookAway = ts;
      }
    }

    // Cảnh báo mất tập trung liên tục >= 30 giây
    if (instantScore < 50) {
      if (!this.awayStart) this.awayStart = ts;
      const dur = (ts - this.awayStart) / 1000;
      if (dur >= 30 && !this.alertTriggeredForStreak) {
        this.alertTriggeredForStreak = true;
        this.away30sCount += 1;
        this.onDistractionAlert({ durationSec: Math.round(dur), instantScore });
      }
    } else {
      this.awayStart = null;
      this.alertTriggeredForStreak = false;
    }

    this.windowScores.push(instantScore);
    this.allScores.push(instantScore);
    this.valenceSum += affect.valence;
    if (this.emotionCounts[affect.state] !== undefined) {
      this.emotionCounts[affect.state] += 1;
    }
    this.sectionBuckets[this.currentSection].push(instantScore);

    if (ts - this._lastTimelineTs >= 2500) {
      this._lastTimelineTs = ts;
      const elapsedSec = Math.floor((ts - this.startTime) / 1000);
      const mm = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
      const ss = String(elapsedSec % 60).padStart(2, "0");
      this.timeline.push({ timeLabel: `${mm}:${ss}`, score: instantScore });
      if (this.timeline.length > 30) this.timeline.shift();
    }

    this.onTelemetryUpdate({
      instantScore, poseScore, eyeScore, behaviorScore,
      yaw, pitch, ear, dominantEmotion: affect.state, affect, landmarks: currentLandmarks
    });
  }

  async flushWindow() {
    if (this.windowScores.length === 0) return;
    const avg = this.windowScores.reduce((a, b) => a + b, 0) / this.windowScores.length;
    const now = Date.now();
    const payload = {
      user_id: this.userId,
      lesson_id: this.lessonId,
      session_id: this.sessionId,
      window_start: new Date(this.windowStart).toISOString(),
      window_end: new Date(now).toISOString(),
      pose_score: Math.round(avg),
      eye_score: Math.round(avg),
      behavior_score: 100,
      attention_score: Math.round(avg * 10) / 10,
      dominant_emotion: "ENGAGED",
      emotion_valence: 0.78,
      distraction_streak_sec: this.awayStart ? Math.round((now - this.awayStart) / 1000) : 0,
    };
    this.windowScores = [];
    this.windowStart = now;

    try {
      const res = await fetch(`${this.apiBaseUrl}/analytics/attention/window`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-Key": this.apiKey },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        this.onWindowSynced(data);
      }
    } catch (_) {}
  }

  getSessionAnalytics() {
    const n = this.allScores.length;
    if (n === 0) {
      // Dữ liệu mẫu chuẩn hóa nếu học viên chưa bật webcam khi làm bài
      return {
        isSimulated: true,
        avgAttention: 67.2,
        highFocusPct: 37.5,
        mediumFocusPct: 37.5,
        lowFocusPct: 25.0,
        distractedPct: 0.0,
        away30sCount: 1,
        emotionValence: 0.68,
        dominantEmotion: "ENGAGED",
        dominantEmotionVi: "Tập trung / Bình thường",
        emotionDistribution: { ENGAGED: 50.0, BORED: 25.0, HAPPY: 12.5, DROWSY: 12.5, CONFUSED: 0.0, ANGRY: 0.0 },
        sectionScores: { "Đọc đoạn A-C": 78, "Làm Q1-4 (T/F/NG)": 54, "Đọc đoạn D-F": 72, "Làm Q5-7 (MCQ)": 63 },
        distractionEvents: { lookAway: 2, lookDown: 1, drowsyYawn: 1 },
        timeline: [
          { timeLabel: "00:00", score: 85 }, { timeLabel: "00:20", score: 74 },
          { timeLabel: "00:40", score: 56 }, { timeLabel: "01:00", score: 53 },
          { timeLabel: "01:20", score: 66 }, { timeLabel: "01:40", score: 79 },
          { timeLabel: "02:00", score: 64 }, { timeLabel: "02:20", score: 55 }
        ]
      };
    }

    const avgAttention = Number((this.allScores.reduce((a, b) => a + b, 0) / n).toFixed(1));
    let high = 0, med = 0, low = 0, distCnt = 0;
    for (const s of this.allScores) {
      if (s >= 75) high++;
      else if (s >= 55) med++;
      else if (s >= 35) low++;
      else distCnt++;
    }

    const emotionDistribution = {};
    let domKey = "ENGAGED", domMax = -1;
    for (const [k, cnt] of Object.entries(this.emotionCounts)) {
      emotionDistribution[k] = Number(((cnt / n) * 100).toFixed(1));
      if (cnt > domMax) { domMax = cnt; domKey = k; }
    }
    const labelMap = {
      ENGAGED: "Tập trung / Bình thường", HAPPY: "Vui vẻ / Hứng thú",
      BORED: "Chán nản / Lơ đãng", DROWSY: "Buồn ngủ / Mệt mỏi",
      CONFUSED: "Bối rối / Căng thẳng", ANGRY: "Cáu giận / Khó chịu"
    };

    const sectionScores = {};
    for (const [sec, arr] of Object.entries(this.sectionBuckets)) {
      sectionScores[sec] = arr.length > 0
        ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length)
        : Math.round(avgAttention);
    }

    return {
      isSimulated: false,
      avgAttention,
      highFocusPct: Number(((high / n) * 100).toFixed(1)),
      mediumFocusPct: Number(((med / n) * 100).toFixed(1)),
      lowFocusPct: Number(((low / n) * 100).toFixed(1)),
      distractedPct: Number(((distCnt / n) * 100).toFixed(1)),
      away30sCount: this.away30sCount,
      emotionValence: Number((this.valenceSum / n).toFixed(2)),
      dominantEmotion: domKey,
      dominantEmotionVi: labelMap[domKey],
      emotionDistribution,
      sectionScores,
      distractionEvents: this.distractionEvents,
      timeline: this.timeline.length >= 2 ? this.timeline : [
        { timeLabel: "00:00", score: avgAttention }, { timeLabel: "00:10", score: avgAttention }
      ]
    };
  }
}
