declare module '@/ai-engagement/browser/engine.js' {
  export interface EngagementWindow {
    valenceMean?: number | null;
    frames: number;
    facePresentRatio?: number | null;
    expression?: { positive?: number; neutral?: number; negative?: number; confused?: number } | null;
    ascore?: number;
    level?: string;
  }

  export interface EngagementSummary {
    windows: EngagementWindow[];
    avgAscore: number | null;
    eface: number | null;
    durationSec: number;
    interventions: number;
  }

  export class EngagementEngine {
    constructor(opts: Record<string, unknown>);
    on(type: string, cb: (payload: Record<string, unknown>) => void): () => void;
    startCamera(deviceId?: string): Promise<void>;
    stopCamera(): void;
    start(): void;
    stop(): EngagementSummary;
    interventionHandled(): void;
    attachLessonVideo(el: HTMLVideoElement | null): void;
  }
}

declare module '@/ai-engagement/core/index.js' {
  export const DEFAULT_CONFIG: {
    behavior: { idleSeconds: Record<string, number> };
    intervention: Record<string, string>;
  };
  export const LEVEL_LABEL_VI: Record<string, string>;
  export const SATISFACTION_LABEL_VI: Record<string, string>;
  export function computeEface(windows: unknown[]): number | null;
  export function computeSindex(input: {
    eface: number | null;
    etext: number | null;
    stars: number | null;
  }): { sindex: number; level: string; weightsUsed: Record<string, number> } | null;
}