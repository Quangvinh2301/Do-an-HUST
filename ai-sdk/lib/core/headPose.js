// AUTO-GENERATED từ frontend/src/ai-engagement/core/headPose.ts — không sửa trực tiếp
/**
 * ƯỚC LƯỢNG TƯ THẾ ĐẦU (Head Pose) — bài toán Perspective-n-Point (PnP)
 * --------------------------------------------------------------------
 * Cho N điểm 3D của một mô hình khuôn mặt chuẩn và N điểm 2D tương ứng trên ảnh,
 * tìm phép quay R và tịnh tiến T sao cho phép chiếu phối cảnh của R·P + T khớp với
 * điểm ảnh. Ở đây cài đặt thuật toán POSIT (DeMenthon & Davis, 1995): xấp xỉ phép
 * chiếu phối cảnh bằng phép chiếu trực giao có tỉ lệ (SOP) rồi lặp hiệu chỉnh —
 * nhẹ, không cần OpenCV, chạy < 0.05 ms/khung hình trên trình duyệt.
 *
 * Hệ toạ độ camera: X sang phải, Y hướng xuống, Z hướng vào cảnh (ra xa camera).
 * Mô hình 3D dưới đây được biểu diễn ở tư thế nhìn thẳng camera (R = I), đơn vị ~ mm,
 * gốc tại chóp mũi.
 */
export const POSE_LANDMARKS = {
    noseTip: 1,
    chin: 152,
    imageLeftEyeOuter: 33, // khoé ngoài mắt phải người học (bên trái ảnh)
    imageRightEyeOuter: 263, // khoé ngoài mắt trái người học
    imageLeftMouth: 61,
    imageRightMouth: 291,
};
export const FACE_MODEL_3D = [
    { x: 0, y: 0, z: 0 }, // chóp mũi (điểm tham chiếu)
    { x: 0, y: 330, z: 65 }, // cằm
    { x: -225, y: -170, z: 135 }, // khoé mắt ngoài (trái ảnh)
    { x: 225, y: -170, z: 135 }, // khoé mắt ngoài (phải ảnh)
    { x: -150, y: 150, z: 125 }, // khoé miệng (trái ảnh)
    { x: 150, y: 150, z: 125 }, // khoé miệng (phải ảnh)
];
const MODEL_INDICES = [
    POSE_LANDMARKS.noseTip,
    POSE_LANDMARKS.chin,
    POSE_LANDMARKS.imageLeftEyeOuter,
    POSE_LANDMARKS.imageRightEyeOuter,
    POSE_LANDMARKS.imageLeftMouth,
    POSE_LANDMARKS.imageRightMouth,
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
];
const norm = (a) => Math.hypot(a[0], a[1], a[2]);
const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const RAD2DEG = 180 / Math.PI;
function invert3(m) {
    const [a, b, c] = m;
    const det = a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
    if (Math.abs(det) < 1e-12)
        return null;
    const inv = 1 / det;
    return [
        [(b[1] * c[2] - b[2] * c[1]) * inv, (a[2] * c[1] - a[1] * c[2]) * inv, (a[1] * b[2] - a[2] * b[1]) * inv],
        [(b[2] * c[0] - b[0] * c[2]) * inv, (a[0] * c[2] - a[2] * c[0]) * inv, (a[2] * b[0] - a[0] * b[2]) * inv],
        [(b[0] * c[1] - b[1] * c[0]) * inv, (a[1] * c[0] - a[0] * c[1]) * inv, (a[0] * b[1] - a[1] * b[0]) * inv],
    ];
}
/** Ma trận giả nghịch đảo B = (AᵀA)⁻¹Aᵀ của ma trận vật thể A (n-1 × 3), tính sẵn 1 lần. */
function objectPseudoInverse(model) {
    const A = model.slice(1).map((p) => [p.x - model[0].x, p.y - model[0].y, p.z - model[0].z]);
    const AtA = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
    ];
    for (const r of A)
        for (let i = 0; i < 3; i++)
            for (let j = 0; j < 3; j++)
                AtA[i][j] += r[i] * r[j];
    const inv = invert3(AtA);
    if (!inv)
        throw new Error('Mô hình 3D suy biến (các điểm đồng phẳng).');
    // B[i][k] = Σ_j inv[i][j] · A[k][j]
    return [0, 1, 2].map((i) => A.map((row) => inv[i][0] * row[0] + inv[i][1] * row[1] + inv[i][2] * row[2]));
}
const MODEL_B = objectPseudoInverse(FACE_MODEL_3D);
const MODEL_A = FACE_MODEL_3D.slice(1).map((p) => [p.x, p.y, p.z]);
/**
 * POSIT. imagePoints: toạ độ pixel đã trừ tâm ảnh (principal point), cùng thứ tự với FACE_MODEL_3D.
 * focal: tiêu cự (pixel). Với webcam chưa hiệu chỉnh, xấp xỉ focal ≈ chiều rộng ảnh.
 */
export function posit(imagePoints, focal, maxIter = 30, tol = 1e-5) {
    const n = FACE_MODEL_3D.length;
    if (imagePoints.length !== n)
        throw new Error(`POSIT cần ${n} điểm ảnh`);
    const x0 = imagePoints[0].x;
    const y0 = imagePoints[0].y;
    let eps = new Array(n - 1).fill(0);
    let i = [1, 0, 0];
    let j = [0, 1, 0];
    let k = [0, 0, 1];
    let s = 1;
    let it = 0;
    for (; it < maxIter; it++) {
        const xp = imagePoints.slice(1).map((p, idx) => p.x * (1 + eps[idx]) - x0);
        const yp = imagePoints.slice(1).map((p, idx) => p.y * (1 + eps[idx]) - y0);
        const I = [0, 1, 2].map((r) => MODEL_B[r].reduce((acc, b, c) => acc + b * xp[c], 0));
        const J = [0, 1, 2].map((r) => MODEL_B[r].reduce((acc, b, c) => acc + b * yp[c], 0));
        const sI = norm(I);
        const sJ = norm(J);
        if (sI < 1e-9 || sJ < 1e-9)
            return null;
        s = (sI + sJ) / 2;
        i = scale(I, 1 / sI);
        j = scale(J, 1 / sJ);
        k = cross(i, j);
        k = scale(k, 1 / norm(k));
        const z0 = focal / s;
        const next = MODEL_A.map((a) => dot(a, k) / z0);
        const delta = Math.max(...next.map((e, idx) => Math.abs(e - eps[idx])));
        eps = next;
        if (delta < tol)
            break;
    }
    // Trực chuẩn hoá lại ma trận quay
    let jj = cross(k, i);
    jj = scale(jj, 1 / norm(jj));
    const kk = cross(i, jj);
    return {
        rotation: [i, jj, kk],
        translation: [x0 / s, y0 / s, focal / s],
        iterations: it + 1,
    };
}
/**
 * Phân rã ma trận quay theo quy ước R = Rz(roll)·Ry(yaw)·Rx(pitch).
 * Với hệ toạ độ trên: pitch > 0 ⇔ cúi xuống; yaw ≠ 0 ⇔ quay ngang; roll ≠ 0 ⇔ nghiêng đầu.
 */
export function eulerFromRotation(R) {
    const r20 = Math.max(-1, Math.min(1, R[2][0]));
    return {
        yaw: Math.asin(-r20) * RAD2DEG,
        pitch: Math.atan2(R[2][1], R[2][2]) * RAD2DEG,
        roll: Math.atan2(R[1][0], R[0][0]) * RAD2DEG,
    };
}
/** Lấy góc từ ma trận biến đổi 4×4 (column-major) mà MediaPipe trả về khi bật outputFacialTransformationMatrixes. */
export function eulerFromMediapipeMatrix(data) {
    // column-major: phần tử (hàng r, cột c) = data[c*4 + r]
    const col = (c) => {
        const v = [data[c * 4], data[c * 4 + 1], data[c * 4 + 2]];
        const l = norm(v) || 1; // loại bỏ hệ số tỉ lệ nếu có
        return scale(v, 1 / l);
    };
    const c0 = col(0), c1 = col(1), c2 = col(2);
    const R = [
        [c0[0], c1[0], c2[0]],
        [c0[1], c1[1], c2[1]],
        [c0[2], c1[2], c2[2]],
    ];
    return eulerFromRotation(R);
}
/** Ước lượng tư thế đầu từ 478 landmarks (toạ độ chuẩn hoá) bằng POSIT. */
export function headPoseFromLandmarks(landmarks, width, height) {
    const cx = width / 2;
    const cy = height / 2;
    const pts = MODEL_INDICES.map((idx) => ({ x: landmarks[idx].x * width - cx, y: landmarks[idx].y * height - cy }));
    const res = posit(pts, width);
    return res ? eulerFromRotation(res.rotation) : null;
}
export function subtractPose(p, offset) {
    const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
    return { yaw: wrap(p.yaw - offset.yaw), pitch: wrap(p.pitch - offset.pitch), roll: wrap(p.roll - offset.roll) };
}
/** Hàm dốc tuyến tính: ≤ ok → 1, ≥ max → 0. */
export function ramp(value, ok, max) {
    const v = Math.abs(value);
    if (v <= ok)
        return 1;
    if (v >= max)
        return 0;
    return 1 - (v - ok) / (max - ok);
}
/** Điểm tư thế của 1 khung hình: lấy min để chỉ cần lệch mạnh 1 trục là bị trừ điểm. */
export function poseScore(pose, cfg) {
    return Math.min(ramp(pose.yaw, cfg.yawOk, cfg.yawMax), ramp(pose.pitch, cfg.pitchOk, cfg.pitchMax), ramp(pose.roll, cfg.rollOk, cfg.rollMax));
}
/** Tiện ích cho test: tạo ma trận quay từ góc (độ) theo cùng quy ước. */
export function rotationFromEuler({ yaw, pitch, roll }) {
    const [y, p, r] = [yaw, pitch, roll].map((d) => (d * Math.PI) / 180);
    const Rx = [[1, 0, 0], [0, Math.cos(p), -Math.sin(p)], [0, Math.sin(p), Math.cos(p)]];
    const Ry = [[Math.cos(y), 0, Math.sin(y)], [0, 1, 0], [-Math.sin(y), 0, Math.cos(y)]];
    const Rz = [[Math.cos(r), -Math.sin(r), 0], [Math.sin(r), Math.cos(r), 0], [0, 0, 1]];
    const mul = (A, B) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]));
    return mul(Rz, mul(Ry, Rx));
}
