declare module '@ai-sdk/browser/engine.js' {
  export type AttentionLevel = 'HIGH' | 'REDUCED' | 'DISTRACTED'
  export type ContentType = 'VIDEO' | 'PRACTICE' | 'TEST'

  export interface ExpressionDistribution {
    positive: number
    neutral: number
    negative: number
    confused: number
  }

  export interface AttentionWindow {
    index: number
    startedAt: number
    endedAt: number
    videoTimeStart: number | null
    videoTimeEnd: number | null
    sPose: number | null
    sEye: number | null
    sBehavior: number
    ascore: number
    level: AttentionLevel
    mode: 'multimodal' | 'behavior-only'
    facePresentRatio: number | null
    perclos: number | null
    offScreenRatio: number | null
    yawMean: number | null
    pitchMean: number | null
    blinkCount: number
    hiddenSeconds: number
    idleSeconds: number
    tabSwitches: number
    valenceMean: number | null
    expression: ExpressionDistribution | null
    frames: number
    fps: number
    quality: number | null
    quizActive: boolean
  }

  export interface AttentionState {
    rolling: number
    level: AttentionLevel
    lowStreakSeconds: number
  }

  export interface InterventionEvent {
    mode: 'quiz' | 'warning' | 'none'
    rolling: number
  }

  export interface CalibrationResult {
    calibration: Record<string, unknown>
    quality: Record<string, unknown>
  }

  export interface EngagementSummary {
    windows: AttentionWindow[]
    avgAscore: number | null
    eface: number | null
    durationSec: number
    interventions: number
    avgFps: number | null
    avgLatencyMs: number | null
    p95LatencyMs: number | null
    calibration: Record<string, unknown> | null
    configVersion: string
  }

  export interface EngagementEngineOptions {
    cameraVideo?: HTMLVideoElement | null
    lessonVideo?: HTMLVideoElement | null
    landmarker?: unknown
    cameraEnabled: boolean
    contentType: ContentType
    sourceMode?: 'webcam' | 'file'
    config?: Record<string, unknown>
  }

  export interface SecondMetrics {
    t: number
    sPose: number | null
    sEye: number | null
    sBehavior: number
    ascore: number
    rolling: number
    quality: number | null
    frames: number
    videoTime: number | null
  }

  export class EngagementEngine {
    constructor(opts: EngagementEngineOptions)
    on(type: 'second', cb: (payload: SecondMetrics) => void): () => void
    on(type: 'state', cb: (payload: AttentionState) => void): () => void
    on(type: 'window', cb: (payload: AttentionWindow) => void): () => void
    on(type: 'intervention', cb: (payload: InterventionEvent) => void): () => void
    on(type: 'error', cb: (payload: unknown) => void): () => void
    on(type: string, cb: (payload: unknown) => void): () => void
    startCamera(deviceId?: string): Promise<void>
    stopCamera(): void
    calibrate(
      seconds?: number,
      onProgress?: (progress: number, frame: unknown) => void,
    ): Promise<CalibrationResult>
    start(): void
    attachLessonVideo(el: HTMLVideoElement | null): void
    setQuizActive(active: boolean): void
    interventionHandled(): void
    getWindows(): AttentionWindow[]
    stop(): EngagementSummary
  }
}

declare module '@ai-sdk/core/index.js' {
  import type {
    AttentionLevel,
    AttentionWindow,
  } from '@ai-sdk/browser/engine.js'

  export type SatisfactionLevel = 'SATISFIED' | 'NEUTRAL' | 'UNSATISFIED'

  export interface PoseAngles {
    yaw: number
    pitch: number
    roll: number
  }

  export interface ExpressionScores {
    positive: number
    negative: number
    confused: number
    neutral?: number
  }

  export const LEFT_EYE_IDX: number[]
  export const RIGHT_EYE_IDX: number[]
  export const POSE_LANDMARKS: {
    noseTip: number
    chin: number
    imageLeftEyeOuter: number
    imageRightEyeOuter: number
    imageLeftMouth: number
    imageRightMouth: number
  }
  export const ZERO_EXPRESSION: ExpressionScores

  export const DEFAULT_CONFIG: {
    version: string
    behavior: { idleSeconds: Record<string, number>; unfocusedFactor: number; idleFactor: number }
    intervention: Record<string, string>
    eye: {
      defaultEarThreshold: number
      calibratedRatio: number
      minThreshold: number
      maxThreshold: number
      blinkMaxMs: number
    }
    pose: {
      yawOk: number
      yawMax: number
      pitchOk: number
      pitchMax: number
      rollOk: number
      rollMax: number
    }
    weights: {
      pose: number
      eye: number
      behavior: number
    }
    thresholds: { high: number; low: number }
    expression: {
      gain: number
      positiveCut: number
      negativeCut: number
      confusedCut: number
    }
  }
  export const LEVEL_LABEL_VI: Record<AttentionLevel, string>
  export const SATISFACTION_LABEL_VI: Record<SatisfactionLevel, string>

  export function mergeConfig(partial?: Record<string, unknown>): Record<string, unknown>
  export function averageEAR(
    landmarks: Array<{ x: number; y: number; z?: number }>,
    width?: number,
    height?: number,
  ): number
  export function personalEarThreshold(
    baselineEar: number,
    ratio?: number,
    minThreshold?: number,
    maxThreshold?: number,
    fallback?: number,
  ): number
  export function headPoseFromLandmarks(
    landmarks: Array<{ x: number; y: number; z?: number }>,
    width?: number,
    height?: number,
  ): PoseAngles | null
  export function subtractPose(pose: PoseAngles, baseline: PoseAngles): PoseAngles
  export function poseScore(
    pose: PoseAngles | null,
    cfg?: Record<string, number>,
  ): number
  export function classifyAttention(ascore: number, cfg?: Record<string, unknown>): AttentionLevel
  export function toBlendshapeMap(
    categories?: Array<{ categoryName: string; score: number }>,
  ): Record<string, number>
  export function subtractBaseline(
    expr: ExpressionScores,
    baseline?: ExpressionScores | null,
  ): ExpressionScores
  export function expressionScores(
    map: Record<string, number>,
    cfg?: Record<string, unknown>,
  ): ExpressionScores
  export function valenceOf(expr: ExpressionScores, gain?: number): number
  export function computeEface(windows: AttentionWindow[]): number | null
  export function computeSindex(
    input: { eface?: number | null; etext?: number | null; stars?: number | null },
    weights?: { face: number; text: number; stars: number },
  ): { sindex: number; level: SatisfactionLevel; weightsUsed: Record<string, number> } | null
}
