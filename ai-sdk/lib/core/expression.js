// AUTO-GENERATED từ frontend/src/ai-engagement/core/expression.ts — không sửa trực tiếp
const avg = (bs, ...names) => names.reduce((s, n) => s + (bs[n] ?? 0), 0) / names.length;
export function toBlendshapeMap(categories) {
    const out = {};
    if (!categories)
        return out;
    for (const c of categories)
        out[c.categoryName] = c.score;
    return out;
}
export function expressionScores(bs) {
    return {
        positive: 0.7 * avg(bs, 'mouthSmileLeft', 'mouthSmileRight') + 0.3 * avg(bs, 'cheekSquintLeft', 'cheekSquintRight'),
        negative: 0.4 * avg(bs, 'browDownLeft', 'browDownRight') +
            0.4 * avg(bs, 'mouthFrownLeft', 'mouthFrownRight') +
            0.2 * avg(bs, 'noseSneerLeft', 'noseSneerRight'),
        confused: avg(bs, 'browInnerUp'),
    };
}
export const ZERO_EXPRESSION = { positive: 0, negative: 0, confused: 0 };
export function subtractBaseline(s, base) {
    return {
        positive: Math.max(0, s.positive - base.positive),
        negative: Math.max(0, s.negative - base.negative),
        confused: Math.max(0, s.confused - base.confused),
    };
}
export function valenceOf(s, gain) {
    const v = 0.5 + gain * (s.positive - s.negative - 0.5 * s.confused);
    return Math.min(1, Math.max(0, v));
}
export function categorize(s, cuts) {
    if (s.positive >= cuts.positiveCut && s.positive >= s.negative)
        return 'positive';
    if (s.negative >= cuts.negativeCut)
        return 'negative';
    if (s.confused >= cuts.confusedCut)
        return 'confused';
    return 'neutral';
}
export function distribution(cats) {
    if (!cats.length)
        return null;
    const d = { positive: 0, neutral: 0, negative: 0, confused: 0 };
    for (const c of cats)
        d[c] += 1;
    for (const k of Object.keys(d))
        d[k] = d[k] / cats.length;
    return d;
}
