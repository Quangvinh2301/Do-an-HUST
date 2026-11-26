const LEFT_EYE_INDICES = [362, 385, 387, 263, 373, 380];
const RIGHT_EYE_INDICES = [33, 160, 158, 133, 153, 144];

function euclideanDist(pA, pB) {
  const dx = pA.x - pB.x;
  const dy = pA.y - pB.y;
  const dz = (pA.z || 0) - (pB.z || 0);
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function singleEyeEAR(landmarks, indices) {
  const p1 = landmarks[indices[0]];
  const p2 = landmarks[indices[1]];
  const p3 = landmarks[indices[2]];
  const p4 = landmarks[indices[3]];
  const p5 = landmarks[indices[4]];
  const p6 = landmarks[indices[5]];

  if (!p1 || !p2 || !p3 || !p4 || !p5 || !p6) return 0.3;

  const vertical1 = euclideanDist(p2, p6);
  const vertical2 = euclideanDist(p3, p5);
  const horizontal = euclideanDist(p1, p4);

  if (horizontal < 1e-6) return 0.3;
  return (vertical1 + vertical2) / (2.0 * horizontal);
}

export function computeEyeMetrics(landmarks, closedDurationSec = 0) {
  if (!landmarks || landmarks.length < 400) {
    return { ear: 0, isClosed: true, isDrowsy: true, eyeScore: 0.0 };
  }

  const leftEAR = singleEyeEAR(landmarks, LEFT_EYE_INDICES);
  const rightEAR = singleEyeEAR(landmarks, RIGHT_EYE_INDICES);
  const avgEAR = (leftEAR + rightEAR) / 2.0;

  const isClosed = avgEAR < 0.20;
  const isDrowsy = isClosed && closedDurationSec >= 2.0;

  let eyeScore = 1.0;
  if (isDrowsy) eyeScore = 0.0;
  else if (isClosed) eyeScore = 0.75;
  else if (avgEAR < 0.23) eyeScore = 0.65;

  return {
    ear: Number(avgEAR.toFixed(4)),
    isClosed,
    isDrowsy,
    eyeScore,
  };
}
