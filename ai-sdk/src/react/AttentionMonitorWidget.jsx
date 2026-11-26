import React, { useState } from "react";
import { useAttentionTracker } from "./useAttentionTracker.js";

const DEFAULT_MINI_QUIZZES = [
  {
    question: "Từ vựng IELTS Academic nào đồng nghĩa với 'tăng nhanh đáng kể'?",
    options: ["Surge / Escalate", "Dwindle", "Stagnate", "Fluctuate"],
    correctIndex: 0,
  },
];

export function AttentionMonitorWidget({
  apiBaseUrl = "http://localhost:8001/api/v1",
  apiKey = "hust_ielts_ai_secret_2026",
  sessionId,
  userId,
  lessonId,
  lessonType = "VIDEO_LECTURE",
  getCurrentVideoTime,
  onPauseContent,
  onResumeContent,
  miniQuizBank = DEFAULT_MINI_QUIZZES,
}) {
  const [cameraOn, setCameraOn] = useState(true);
  const [selectedOption, setSelectedOption] = useState(null);

  const { videoRef, telemetry, activeAlert, isTracking, dismissAlert } = useAttentionTracker({
    apiBaseUrl,
    apiKey,
    sessionId,
    userId,
    lessonId,
    lessonType,
    cameraEnabled: cameraOn,
    getCurrentVideoTime,
    onPauseContent,
  });

  const score = telemetry.instantScore;
  const statusColor = score >= 75 ? "#16a34a" : score >= 40 ? "#d97706" : "#dc2626";
  const statusLabel = score >= 75 ? "Tập trung cao" : score >= 40 ? "Giảm tập trung" : "Mất tập trung";
  const currentQuiz = miniQuizBank[0];

  const handleCompleteQuiz = () => {
    setSelectedOption(null);
    dismissAlert();
    if (onResumeContent) onResumeContent();
  };

  return (
    <div style={{ border: "1px solid #e2e8f0", borderRadius: 12, padding: 12, background: "#f8fafc", maxWidth: 340 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <strong style={{ fontSize: 13, color: "#0f172a" }}>AI Giám sát Tập trung</strong>
        <button onClick={() => setCameraOn((prev) => !prev)} style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, border: "1px solid #cbd5e1", cursor: "pointer" }}>
          {cameraOn ? "Tắt Camera" : "Bật Camera"}
        </button>
      </div>

      {cameraOn && (
        <video ref={videoRef} muted playsInline style={{ width: "100%", height: 140, objectFit: "cover", borderRadius: 8, background: "#000", transform: "scaleX(-1)" }} />
      )}

      <div style={{ marginTop: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
          <span style={{ color: statusColor, fontWeight: 600 }}>{statusLabel}</span>
          <span>{score}%</span>
        </div>
        <div style={{ width: "100%", height: 8, background: "#e2e8f0", borderRadius: 4, overflow: "hidden" }}>
          <div style={{ width: `${score}%`, height: "100%", background: statusColor, transition: "width 0.3s ease" }} />
        </div>
        {cameraOn && isTracking && (
          <div style={{ fontSize: 11, color: "#64748b", marginTop: 6 }}>
            Yaw: {telemetry.yaw}° | Pitch: {telemetry.pitch}° | EAR: {telemetry.ear} | Cảm xúc: {telemetry.dominantEmotion}
          </div>
        )}
      </div>

      {activeAlert && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.65)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
          <div style={{ background: "#fff", padding: 24, borderRadius: 14, maxWidth: 440, width: "90%" }}>
            <h4 style={{ margin: "0 0 8px", color: "#dc2626" }}>Nhắc nhở tập trung học tập</h4>
            <p style={{ fontSize: 13, color: "#475569", marginBottom: 14 }}>
              Hệ thống nhận thấy bạn vừa xao nhãng ({activeAlert.intervention_reason}). Hãy trả lời nhanh câu hỏi sau để tiếp tục bài học:
            </p>
            <p style={{ fontWeight: 600, fontSize: 14 }}>{currentQuiz.question}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, margin: "12px 0" }}>
              {currentQuiz.options.map((opt, idx) => (
                <button key={idx} onClick={() => setSelectedOption(idx)} style={{ textAlign: "left", padding: "8px 12px", borderRadius: 8, border: selectedOption === idx ? "2px solid #2563eb" : "1px solid #cbd5e1", background: selectedOption === idx ? "#eff6ff" : "#fff", cursor: "pointer" }}>
                  {opt}
                </button>
              ))}
            </div>
            <button disabled={selectedOption === null} onClick={handleCompleteQuiz} style={{ width: "100%", padding: "10px", borderRadius: 8, border: "none", background: selectedOption !== null ? "#2563eb" : "#94a3b8", color: "#fff", fontWeight: 600, cursor: selectedOption !== null ? "pointer" : "not-allowed" }}>
              Xác nhận & Tiếp tục học
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
