// AUTO-GENERATED từ frontend/src/ai-engagement/core/frameProcessor.ts — không sửa trực tiếp
import { averageEAR } from './ear.js';
import { categorize, expressionScores, subtractBaseline, toBlendshapeMap, valenceOf, ZERO_EXPRESSION } from './expression.js';
import { eulerFromMediapipeMatrix, headPoseFromLandmarks, POSE_LANDMARKS, subtractPose } from './headPose.js';
/**
 * Chuyển kết quả MediaPipe của 1 khung hình thành vector đặc trưng.
 * Đây là ranh giới quyền riêng tư: sau bước này chỉ còn các con số, không còn ảnh.
 */
export function extractFrameFeatures(result, dims, calibration, cfg, t, brightnessQuality = 1) {
    const lm = result?.faceLandmarks?.[0];
    if (!lm || lm.length < 468) {
        return { t, facePresent: false, quality: brightnessQuality };
    }
    let rawPose = cfg.vision.headPoseMethod === 'matrix' && result?.facialTransformationMatrixes?.[0]?.data
        ? eulerFromMediapipeMatrix(result.facialTransformationMatrixes[0].data)
        : headPoseFromLandmarks(lm, dims.width, dims.height);
    if (!rawPose)
        rawPose = { yaw: 90, pitch: 90, roll: 0 }; // không giải được → coi như lệch hẳn
    const pose = calibration ? subtractPose(rawPose, calibration.poseOffset) : rawPose;
    const ear = averageEAR(lm, dims.width, dims.height);
    const threshold = calibration?.earThreshold ?? cfg.eye.defaultEarThreshold;
    const exprRaw = expressionScores(toBlendshapeMap(result?.faceBlendshapes?.[0]?.categories));
    const expr = subtractBaseline(exprRaw, calibration?.expressionBaseline ?? ZERO_EXPRESSION);
    // Kích thước khuôn mặt (khoảng cách 2 khoé mắt ngoài / độ rộng ảnh) → mặt quá xa = chất lượng thấp
    const a = lm[POSE_LANDMARKS.imageLeftEyeOuter];
    const b = lm[POSE_LANDMARKS.imageRightEyeOuter];
    const faceWidthRatio = Math.hypot((a.x - b.x) * dims.width, (a.y - b.y) * dims.height) / dims.width;
    const sizeQuality = Math.min(1, faceWidthRatio / 0.12);
    return {
        t,
        facePresent: true,
        rawPose,
        pose,
        ear,
        eyesClosed: ear < threshold,
        valence: valenceOf(expr, cfg.expression.gain),
        expression: categorize(expr, cfg.expression),
        expressionRaw: exprRaw,
        faceWidthRatio,
        quality: Math.min(brightnessQuality, Math.max(0.2, sizeQuality)),
    };
}
/** Chất lượng theo độ sáng trung bình (0..255) của ảnh thu nhỏ. */
export function brightnessToQuality(meanLuma) {
    if (meanLuma < 25)
        return 0.1;
    if (meanLuma < 60)
        return 0.1 + (0.9 * (meanLuma - 25)) / 35;
    if (meanLuma > 235)
        return 0.4;
    if (meanLuma > 200)
        return 1 - (0.6 * (meanLuma - 200)) / 35;
    return 1;
}
/** Đánh giá chất lượng tín hiệu trước khi vào học (bước "kiểm tra camera"). */
export function assessQuality(frames, meanLuma) {
    const issues = [];
    const face = frames.filter((f) => f.facePresent);
    const faceDetectedRatio = frames.length ? face.length / frames.length : 0;
    const faceWidthRatio = face.length ? face.reduce((s, f) => s + (f.faceWidthRatio ?? 0), 0) / face.length : null;
    if (meanLuma < 60)
        issues.push('Ánh sáng quá tối — hãy bật thêm đèn hoặc quay mặt về phía nguồn sáng.');
    if (meanLuma > 215)
        issues.push('Ảnh bị chói/ngược sáng — tránh ngồi quay lưng về cửa sổ.');
    if (faceDetectedRatio < 0.8)
        issues.push('Không phát hiện khuôn mặt ổn định — hãy ngồi chính diện camera.');
    if (faceWidthRatio != null && faceWidthRatio < 0.07)
        issues.push('Bạn ngồi quá xa camera — hãy lại gần hơn.');
    return { ok: issues.length === 0, brightness: meanLuma, faceDetectedRatio, faceWidthRatio, issues };
}
