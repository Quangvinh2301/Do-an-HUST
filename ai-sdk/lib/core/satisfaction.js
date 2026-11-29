// AUTO-GENERATED từ frontend/src/ai-engagement/core/satisfaction.ts — không sửa trực tiếp
/**
 * CHỈ SỐ HÀI LÒNG ĐA PHƯƠNG THỨC (bản sao phía client để xem trước; bản chính thức
 * được tính ở AI Microservice — app/satisfaction.py — với cùng công thức):
 *
 *   Sindex = 100 · (0.3·Eface + 0.4·Etext + 0.3·Stars/5)
 *
 *   Eface ∈ [0,1]: valence biểu cảm trung bình (trọng số theo số khung hình) trong buổi học
 *   Etext ∈ [0,1]: kỳ vọng cảm xúc PhoBERT = P(tích cực) + 0.5·P(trung tính)
 *   Stars ∈ {1..5}
 * Thiếu phương thức nào (không bật camera / không viết nhận xét) → chuẩn hoá lại trọng số
 * trên các phương thức còn lại.
 */
export const SINDEX_WEIGHTS = { face: 0.3, text: 0.4, stars: 0.3 };
export function computeEface(windows) {
    let num = 0;
    let den = 0;
    for (const w of windows) {
        if (w.valenceMean == null)
            continue;
        const n = Math.max(1, Math.round(w.frames * (w.facePresentRatio ?? 1)));
        num += w.valenceMean * n;
        den += n;
    }
    return den > 0 ? num / den : null;
}
export function etextFromProbs(p) {
    return p.positive + 0.5 * p.neutral;
}
export function satisfactionLevel(sindex) {
    if (sindex >= 70)
        return 'SATISFIED';
    if (sindex >= 40)
        return 'NEUTRAL';
    return 'UNSATISFIED';
}
export const SATISFACTION_LABEL_VI = {
    SATISFIED: 'Hài lòng',
    NEUTRAL: 'Bình thường',
    UNSATISFIED: 'Chưa hài lòng',
};
export function computeSindex(input, weights = SINDEX_WEIGHTS) {
    const parts = [];
    if (input.eface != null)
        parts.push({ w: weights.face, v: input.eface, key: 'face' });
    if (input.etext != null)
        parts.push({ w: weights.text, v: input.etext, key: 'text' });
    if (input.stars != null)
        parts.push({ w: weights.stars, v: input.stars / 5, key: 'stars' });
    const total = parts.reduce((a, p) => a + p.w, 0);
    if (total === 0)
        return null;
    const sindex = (100 * parts.reduce((a, p) => a + p.w * p.v, 0)) / total;
    const weightsUsed = Object.fromEntries(parts.map((p) => [p.key, p.w / total]));
    return { sindex: Math.round(sindex * 100) / 100, weightsUsed, level: satisfactionLevel(sindex) };
}
