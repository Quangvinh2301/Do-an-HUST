import React, { useState } from "react";

export function LessonFeedbackModal({
  apiBaseUrl = "http://localhost:8001/api/v1",
  apiKey = "hust_ielts_ai_secret_2026",
  sessionId,
  userId,
  lessonId,
  cameraEnabled = true,
  onSubmitted,
}) {
  const [stars, setStars] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${apiBaseUrl}/satisfaction/compute`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-API-Key": apiKey },
        body: JSON.stringify({
          session_id: sessionId,
          user_id: userId,
          lesson_id: lessonId,
          star_rating: stars,
          feedback_text: feedbackText,
          camera_enabled: cameraEnabled,
        }),
      });
      const data = await res.json();
      setResult(data);
      if (onSubmitted) onSubmitted(data);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ border: "1px solid #cbd5e1", borderRadius: 12, padding: 20, maxWidth: 460, background: "#fff" }}>
      <h3 style={{ marginTop: 0 }}>Đánh giá mức độ hài lòng bài học</h3>
      {!result ? (
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", fontSize: 13, marginBottom: 6 }}>Mức độ hài lòng (1 - 5 sao):</label>
            <div style={{ display: "flex", gap: 8 }}>
              {[1, 2, 3, 4, 5].map((num) => (
                <button type="button" key={num} onClick={() => setStars(num)} style={{ padding: "6px 12px", borderRadius: 6, border: stars === num ? "2px solid #eab308" : "1px solid #cbd5e1", background: stars >= num ? "#fef9c3" : "#fff", cursor: "pointer", fontWeight: 600 }}>
                  {num} ★
                </button>
              ))}
            </div>
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 13, marginBottom: 6 }}>Nhận xét của bạn về bài giảng / đề luyện:</label>
            <textarea rows={3} value={feedbackText} onChange={(e) => setFeedbackText(e.target.value)} placeholder="Ví dụ: Bài giảng dễ hiểu, tốc độ nghe vừa phải..." style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }} />
          </div>
          <button type="submit" disabled={submitting} style={{ width: "100%", padding: "10px", borderRadius: 8, border: "none", background: "#16a34a", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
            {submitting ? "Đang phân tích bằng AI..." : "Gửi đánh giá"}
          </button>
        </form>
      ) : (
        <div style={{ fontSize: 13, lineHeight: 1.6 }}>
          <p style={{ color: "#16a34a", fontWeight: 700 }}>Cảm ơn bạn đã hoàn thành đánh giá!</p>
          <p><strong>Chỉ số hài lòng tổng hợp:</strong> {(result.satisfaction_index * 100).toFixed(1)}% ({result.satisfaction_level})</p>
          <p><strong>Sắc thái phản hồi (NLP):</strong> {result.sentiment_label} (Tin cậy: {(result.sentiment_confidence * 100).toFixed(1)}%)</p>
          <p><strong>Ghi chú phân tích:</strong> {result.diagnostic_note}</p>
        </div>
      )}
    </div>
  );
}
