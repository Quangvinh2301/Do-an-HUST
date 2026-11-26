import { FaceLandmarker, FilesetResolver } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm";
import { computeEyeMetrics } from "../math/earCalculator.js";
import { estimateHeadPose } from "../math/headPoseEstimator.js";
import { analyzeAffectiveBlendshapes } from "../math/emotionMapper.js";

const MEDIAPIPE_WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const FACE_LANDMARKER_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

export class AttentionTrackerEngine {
  constructor(options) {
    this.apiBaseUrl = options.apiBaseUrl || "http://localhost:8001/api/v1";
    this.apiKey = options.apiKey || "hust_ielts_ai_secret_2026";
    this.sessionId = options.sessionId;
    this.userId = options.userId;
    this.lessonId = options.lessonId;
    this.lessonType = options.lessonType || "VIDEO_LECTURE";

    this.sampleIntervalMs = options.sampleIntervalMs || 200;
    this.windowDurationMs = options.windowDurationMs || 10000;
    this.getCurrentVideoTime = options.getCurrentVideoTime || (() => 0);

    this.onTelemetryUpdate = options.onTelemetryUpdate || (() => {});
    this.onWindowFlushed = options.onWindowFlushed || (() => {});
    this.onDistractionAlert = options.onDistractionAlert || (() => {});
    this.onError = options.onError || ((err) => console.error("[AttentionSDK]", err));

    this.faceLandmarker = null;
    this.videoElement = null;
    this.mediaStream = null;
    this.isRunning = false;
    this.cameraEnabled = false;

    this._sampleTimer = null;
    this._windowTimer = null;
    this._windowIndex = 0;
    this._eyeClosedStartMs = null;
    this._lastInteractionMs = Date.now();
    this._isTabHidden = false;
    this._buffer = this._createEmptyBuffer();

    this._handleVisibilityChange = this._handleVisibilityChange.bind(this);
    this._handleUserActivity = this._handleUserActivity.bind(this);
  }

  _createEmptyBuffer() {
    return { poseScores: [], eyeScores: [], behaviorScores: [], emotionValences: [], emotionCounts: {} };
  }

  async init() {
    const filesetResolver = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
    this.faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
      baseOptions: { modelAssetPath: FACE_LANDMARKER_MODEL_URL, delegate: "GPU" },
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: true,
      runningMode: "VIDEO",
      numFaces: 1,
    });
  }

  async start(videoElement, enableCamera = true) {
    if (this.isRunning) return;
    this.videoElement = videoElement;
    this.cameraEnabled = enableCamera;

    document.addEventListener("visibilitychange", this._handleVisibilityChange);
    window.addEventListener("mousemove", this._handleUserActivity, { passive: true });
    window.addEventListener("keydown", this._handleUserActivity, { passive: true });

    if (enableCamera && this.videoElement) {
      if (!this.faceLandmarker) await this.init();
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: "user" },
        audio: false,
      });
      this.videoElement.srcObject = this.mediaStream;
      await this.videoElement.play();
    }

    await this._postJson("/attention/session/start", {
      session_id: this.sessionId,
      user_id: this.userId,
      lesson_id: this.lessonId,
      lesson_type: this.lessonType,
      camera_enabled: enableCamera,
    });

    this.isRunning = true;
    this._sampleTimer = setInterval(() => this._sampleFrame(), this.sampleIntervalMs);
    this._windowTimer = setInterval(() => this._flushWindow(), this.windowDurationMs);
  }

  stop() {
    this.isRunning = false;
    clearInterval(this._sampleTimer);
    clearInterval(this._windowTimer);
    document.removeEventListener("visibilitychange", this._handleVisibilityChange);
    window.removeEventListener("mousemove", this._handleUserActivity);
    window.removeEventListener("keydown", this._handleUserActivity);
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
  }

  _handleVisibilityChange() {
    this._isTabHidden = document.hidden;
    if (!document.hidden) this._lastInteractionMs = Date.now();
  }

  _handleUserActivity() {
    this._lastInteractionMs = Date.now();
  }

  _computeBehaviorScore() {
    if (this._isTabHidden) return 0.0;
    const idleSec = (Date.now() - this._lastInteractionMs) / 1000.0;
    if (this.lessonType !== "VIDEO_LECTURE" && idleSec > 60) return 0.4;
    return 1.0;
  }

  _sampleFrame() {
    if (!this.isRunning) return;
    const now = Date.now();
    const behaviorScore = this._computeBehaviorScore();

    let poseScore = 1.0, eyeScore = 1.0, yaw = 0, pitch = 0, ear = 0.3;
    let dominantEmotion = "NEUTRAL", emotionValence = 0.6, currentLandmarks = null;

    if (this.cameraEnabled && this.faceLandmarker && this.videoElement && this.videoElement.readyState >= 2) {
      const results = this.faceLandmarker.detectForVideo(this.videoElement, performance.now());
      if (results.faceLandmarks && results.faceLandmarks.length > 0) {
        const landmarks = results.faceLandmarks[0];
        currentLandmarks = landmarks;
        const matrix = results.facialTransformationMatrixes?.[0] || null;
        const blendshapes = results.faceBlendshapes?.[0]?.categories || [];

        const pose = estimateHeadPose(landmarks, matrix);
        poseScore = pose.poseScore;
        yaw = pose.yaw;
        pitch = pose.pitch;

        const initialEye = computeEyeMetrics(landmarks, 0);
        if (initialEye.isClosed) {
          if (!this._eyeClosedStartMs) this._eyeClosedStartMs = now;
        } else {
          this._eyeClosedStartMs = null;
        }
        const closedSec = this._eyeClosedStartMs ? (now - this._eyeClosedStartMs) / 1000.0 : 0;
        const eyeMetrics = computeEyeMetrics(landmarks, closedSec);
        eyeScore = eyeMetrics.eyeScore;
        ear = eyeMetrics.ear;

        const affect = analyzeAffectiveBlendshapes(blendshapes);
        dominantEmotion = affect.dominantEmotion;
        emotionValence = affect.emotionValence;
      } else {
        poseScore = 0.0;
        eyeScore = 0.0;
        ear = 0.0;
      }
    }

    this._buffer.poseScores.push(poseScore);
    this._buffer.eyeScores.push(eyeScore);
    this._buffer.behaviorScores.push(behaviorScore);
    this._buffer.emotionValences.push(emotionValence);
    this._buffer.emotionCounts[dominantEmotion] = (this._buffer.emotionCounts[dominantEmotion] || 0) + 1;

    const instantScore = Math.round(100 * (0.4 * poseScore + 0.3 * eyeScore + 0.3 * behaviorScore));
    this.onTelemetryUpdate({ instantScore, poseScore, eyeScore, behaviorScore, yaw, pitch, ear, dominantEmotion, landmarks: currentLandmarks });
  }

  async _flushWindow() {
    if (!this.isRunning || this._buffer.poseScores.length === 0) return;

    const avg = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
    const poseAvg = Number(avg(this._buffer.poseScores).toFixed(4));
    const eyeAvg = Number(avg(this._buffer.eyeScores).toFixed(4));
    const behAvg = Number(avg(this._buffer.behaviorScores).toFixed(4));
    const valenceAvg = Number(avg(this._buffer.emotionValences).toFixed(4));

    let topEmotion = "NEUTRAL", maxCount = -1;
    for (const [emo, count] of Object.entries(this._buffer.emotionCounts)) {
      if (count > maxCount) { maxCount = count; topEmotion = emo; }
    }

    const payload = {
      session_id: this.sessionId,
      user_id: this.userId,
      lesson_id: this.lessonId,
      lesson_type: this.lessonType,
      window_index: this._windowIndex++,
      video_timestamp_sec: Math.floor(this.getCurrentVideoTime()),
      pose_score: poseAvg,
      eye_score: eyeAvg,
      behavior_score: behAvg,
      dominant_emotion: topEmotion,
      emotion_valence: valenceAvg,
    };

    this._buffer = this._createEmptyBuffer();

    const response = await this._postJson("/attention/ingest", payload);
    if (response) {
      this.onWindowFlushed(response);
      if (response.should_trigger_intervention) this.onDistractionAlert(response);
    }
  }

  async _postJson(path, body) {
    try {
      const res = await fetch(`${this.apiBaseUrl}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-Key": this.apiKey },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      this.onError(err);
      return null;
    }
  }
}
