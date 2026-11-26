const RAD_TO_DEG = 180.0 / Math.PI;

export function estimateHeadPose(landmarks, transformationMatrix = null) {
  let yaw = 0;
  let pitch = 0;
  let roll = 0;

  if (transformationMatrix && transformationMatrix.data && transformationMatrix.data.length === 16) {
    const m = transformationMatrix.data;
    const r00 = m[0], r10 = m[1], r20 = m[2];
    const r01 = m[4], r11 = m[5], r21 = m[6];
    const r02 = m[8], r12 = m[9], r22 = m[10];

    const sy = Math.sqrt(r00 * r00 + r10 * r10);
    const singular = sy < 1e-6;

    if (!singular) {
      pitch = Math.atan2(r21, r22) * RAD_TO_DEG;
      yaw = Math.atan2(-r20, sy) * RAD_TO_DEG;
      roll = Math.atan2(r10, r00) * RAD_TO_DEG;
    } else {
      pitch = Math.atan2(-r12, r11) * RAD_TO_DEG;
      yaw = Math.atan2(-r20, sy) * RAD_TO_DEG;
      roll = 0;
    }
  } else if (landmarks && landmarks.length > 300) {
    const nose = landmarks[1];
    const leftEye = landmarks[33];
    const rightEye = landmarks[263];
    const forehead = landmarks[10];
    const chin = landmarks[152];

    const eyeMidX = (leftEye.x + rightEye.x) / 2;
    const eyeDist = Math.abs(rightEye.x - leftEye.x) || 0.1;
    yaw = ((nose.x - eyeMidX) / eyeDist) * 60.0;

    const faceMidY = (forehead.y + chin.y) / 2;
    const faceHeight = Math.abs(chin.y - forehead.y) || 0.2;
    pitch = ((faceMidY - nose.y) / faceHeight) * 60.0;
  }

  const absYaw = Math.abs(yaw);
  let yawScore = 1.0;
  if (absYaw > 35) yawScore = 0.0;
  else if (absYaw > 20) yawScore = 1.0 - (absYaw - 20) / 15.0;

  let pitchScore = 1.0;
  if (pitch < -25 || pitch > 30) pitchScore = 0.0;
  else if (pitch < -15) pitchScore = 1.0 - (-15 - pitch) / 10.0;
  else if (pitch > 20) pitchScore = 1.0 - (pitch - 20) / 10.0;

  const poseScore = Number(Math.max(0, Math.min(1, 0.6 * yawScore + 0.4 * pitchScore)).toFixed(4));

  return {
    yaw: Number(yaw.toFixed(1)),
    pitch: Number(pitch.toFixed(1)),
    roll: Number(roll.toFixed(1)),
    poseScore,
  };
}
