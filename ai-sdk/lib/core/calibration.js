// AUTO-GENERATED từ frontend/src/ai-engagement/core/calibration.ts — không sửa trực tiếp
import { personalEarThreshold } from './ear.js';
import { ZERO_EXPRESSION } from './expression.js';
/**
 * HIỆU CHỈNH CÁ NHÂN (≈5 giây, người học nhìn thẳng vào nội dung bài học):
 *  - poseOffset: tư thế "nhìn màn hình" của từng người (webcam có thể đặt cao/thấp/lệch)
 *  - earThreshold: ngưỡng nhắm mắt = 72% EAR mở mắt chuẩn (mắt mỗi người to/nhỏ khác nhau)
 *  - expressionBaseline: mức blendshape của khuôn mặt bình thường
 * Dùng trung vị để bền vững với chớp mắt và nhiễu.
 */
const median = (xs) => {
    if (!xs.length)
        return 0;
    const s = [...xs].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const percentile = (xs, p) => {
    if (!xs.length)
        return 0;
    const s = [...xs].sort((a, b) => a - b);
    return s[Math.min(s.length - 1, Math.max(0, Math.round((p / 100) * (s.length - 1))))];
};
export function computeCalibration(frames, cfg) {
    const face = frames.filter((f) => f.facePresent && f.rawPose);
    if (face.length < 5) {
        return {
            poseOffset: { yaw: 0, pitch: 0, roll: 0 },
            earThreshold: cfg.eye.defaultEarThreshold,
            earBaseline: null,
            expressionBaseline: { ...ZERO_EXPRESSION },
            samples: face.length,
        };
    }
    const poseOffset = {
        yaw: median(face.map((f) => f.rawPose.yaw)),
        pitch: median(face.map((f) => f.rawPose.pitch)),
        roll: median(face.map((f) => f.rawPose.roll)),
    };
    // EAR mở mắt chuẩn: bỏ các khung chớp mắt bằng cách lấy phân vị 70
    const ears = face.map((f) => f.ear ?? 0).filter((e) => e > 0);
    const earBaseline = ears.length ? percentile(ears, 70) : null;
    const exprs = face.map((f) => f.expressionRaw).filter(Boolean);
    const expressionBaseline = exprs.length
        ? {
            positive: median(exprs.map((e) => e.positive)),
            negative: median(exprs.map((e) => e.negative)),
            confused: median(exprs.map((e) => e.confused)),
        }
        : { ...ZERO_EXPRESSION };
    return {
        poseOffset,
        earBaseline,
        earThreshold: personalEarThreshold(earBaseline, cfg.eye.calibratedRatio, cfg.eye.minThreshold, cfg.eye.maxThreshold, cfg.eye.defaultEarThreshold),
        expressionBaseline,
        samples: face.length,
    };
}
