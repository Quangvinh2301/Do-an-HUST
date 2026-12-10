// AUTO-GENERATED từ frontend/src/ai-engagement/core/ear.ts — không sửa trực tiếp
/**
 * Eye Aspect Ratio (Soukupová & Čech, 2016):
 *
 *        ‖p2 − p6‖ + ‖p3 − p5‖
 * EAR = ───────────────────────
 *             2 · ‖p1 − p4‖
 *
 * p1, p4: hai khoé mắt; (p2,p6), (p3,p5): các cặp điểm mí trên/mí dưới.
 * Chỉ số landmark theo lưới 478 điểm của MediaPipe Face Landmarker.
 */
export const RIGHT_EYE_IDX = [33, 160, 158, 133, 153, 144]; // mắt phải của người học
export const LEFT_EYE_IDX = [362, 385, 387, 263, 373, 380]; // mắt trái của người học
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** landmarks: toạ độ chuẩn hoá [0,1]; width/height để đổi sang pixel (tránh méo tỉ lệ). */
export function eyeAspectRatio(landmarks, idx, width, height) {
    const p = idx.map((i) => ({ x: landmarks[i].x * width, y: landmarks[i].y * height }));
    const horizontal = dist(p[0], p[3]);
    if (horizontal < 1e-6)
        return 0;
    return (dist(p[1], p[5]) + dist(p[2], p[4])) / (2 * horizontal);
}
export function averageEAR(landmarks, width, height) {
    return ((eyeAspectRatio(landmarks, RIGHT_EYE_IDX, width, height) +
        eyeAspectRatio(landmarks, LEFT_EYE_IDX, width, height)) /
        2);
}
/** Ngưỡng cá nhân hoá từ EAR mở mắt chuẩn đo được lúc hiệu chỉnh. */
export function personalEarThreshold(baseline, ratio, min, max, fallback) {
    if (baseline == null || !Number.isFinite(baseline) || baseline <= 0)
        return fallback;
    return Math.min(max, Math.max(min, baseline * ratio));
}
