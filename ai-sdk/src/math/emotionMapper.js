export function analyzeAffectiveBlendshapes(blendshapeCategories) {
  if (!blendshapeCategories || blendshapeCategories.length === 0) {
    return { dominantEmotion: "NEUTRAL", emotionValence: 0.55 };
  }

  const map = {};
  for (const item of blendshapeCategories) {
    map[item.categoryName] = item.score;
  }

  const smile = ((map.mouthSmileLeft || 0) + (map.mouthSmileRight || 0)) / 2;
  const browDown = ((map.browDownLeft || 0) + (map.browDownRight || 0)) / 2;
  const browInnerUp = map.browInnerUp || 0;
  const frown = ((map.mouthFrownLeft || 0) + (map.mouthFrownRight || 0)) / 2;
  const jawOpen = map.jawOpen || 0;

  if (jawOpen > 0.55 && smile < 0.2) {
    return { dominantEmotion: "BORED_FRUSTRATED", emotionValence: 0.15 };
  }

  if (smile > 0.32) {
    return {
      dominantEmotion: "POSITIVE_ENGAGED",
      emotionValence: Number(Math.min(1.0, 0.75 + smile * 0.25).toFixed(4)),
    };
  }

  if (browDown > 0.35 || (browInnerUp > 0.4 && frown > 0.25)) {
    return { dominantEmotion: "CONFUSED", emotionValence: 0.35 };
  }

  if (frown > 0.35) {
    return { dominantEmotion: "BORED_FRUSTRATED", emotionValence: 0.20 };
  }

  return { dominantEmotion: "NEUTRAL", emotionValence: 0.60 };
}
