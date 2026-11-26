import { useEffect, useRef, useState, useCallback } from "react";
import { AttentionTrackerEngine } from "../core/AttentionTrackerEngine.js";

export function useAttentionTracker({
  apiBaseUrl,
  apiKey,
  sessionId,
  userId,
  lessonId,
  lessonType = "VIDEO_LECTURE",
  cameraEnabled = true,
  getCurrentVideoTime,
  onPauseContent,
}) {
  const videoRef = useRef(null);
  const engineRef = useRef(null);

  const [telemetry, setTelemetry] = useState({
    instantScore: 100,
    yaw: 0,
    pitch: 0,
    ear: 0.3,
    dominantEmotion: "NEUTRAL",
  });
  const [latestWindow, setLatestWindow] = useState(null);
  const [activeAlert, setActiveAlert] = useState(null);
  const [isTracking, setIsTracking] = useState(false);

  useEffect(() => {
    if (!sessionId || !lessonId) return;

    const engine = new AttentionTrackerEngine({
      apiBaseUrl,
      apiKey,
      sessionId,
      userId,
      lessonId,
      lessonType,
      getCurrentVideoTime,
      onTelemetryUpdate: (data) => setTelemetry(data),
      onWindowFlushed: (winRes) => setLatestWindow(winRes),
      onDistractionAlert: (alertRes) => {
        setActiveAlert(alertRes);
        if (onPauseContent) onPauseContent();
      },
    });

    engineRef.current = engine;
    engine
      .start(videoRef.current, cameraEnabled)
      .then(() => setIsTracking(true))
      .catch((err) => console.error("Failed to start AttentionTracker:", err));

    return () => {
      engine.stop();
      setIsTracking(false);
    };
  }, [sessionId, lessonId, cameraEnabled]);

  const dismissAlert = useCallback(() => setActiveAlert(null), []);

  return { videoRef, telemetry, latestWindow, activeAlert, isTracking, dismissAlert };
}
