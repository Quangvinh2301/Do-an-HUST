// AUTO-GENERATED từ frontend/src/ai-engagement/core/config.ts — không sửa trực tiếp
export const DEFAULT_CONFIG = {
    version: 'v1.0',
    weights: { pose: 0.4, eye: 0.3, behavior: 0.3 },
    thresholds: { high: 75, low: 40 },
    windowSeconds: 10,
    rollingSeconds: 10,
    lowStreakSecondsToTrigger: 30,
    interventionCooldownSeconds: 120,
    intervention: { VIDEO: 'quiz', PRACTICE: 'warning', TEST: 'none' },
    pose: { yawOk: 20, yawMax: 45, pitchOk: 15, pitchMax: 35, rollOk: 25, rollMax: 50 },
    eye: { defaultEarThreshold: 0.21, calibratedRatio: 0.72, minThreshold: 0.14, maxThreshold: 0.28, blinkMaxMs: 400 },
    behavior: {
        idleSeconds: { VIDEO: 45, PRACTICE: 90, TEST: 120 },
        unfocusedFactor: 0.6,
        idleFactor: 0.5,
    },
    vision: { targetFps: 10, headPoseMethod: 'posit', minQualityForFullWeight: 0.6 },
    expression: { gain: 0.9, positiveCut: 0.3, negativeCut: 0.22, confusedCut: 0.35 },
};
export function mergeConfig(partial) {
    const merge = (base, over) => {
        if (!over)
            return base;
        const out = Array.isArray(base) ? [...base] : { ...base };
        for (const k of Object.keys(over)) {
            const v = over[k];
            out[k] = v && typeof v === 'object' && !Array.isArray(v) ? merge(base[k] ?? {}, v) : v;
        }
        return out;
    };
    return merge(DEFAULT_CONFIG, partial);
}
export function classifyAttention(ascore, cfg = DEFAULT_CONFIG) {
    if (ascore >= cfg.thresholds.high)
        return 'HIGH';
    if (ascore < cfg.thresholds.low)
        return 'DISTRACTED';
    return 'REDUCED';
}
export const LEVEL_LABEL_VI = {
    HIGH: 'Tập trung cao',
    REDUCED: 'Giảm tập trung',
    DISTRACTED: 'Mất tập trung',
};
