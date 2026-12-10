// AUTO-GENERATED từ frontend/src/ai-engagement/browser/behaviorTracker.ts — không sửa trực tiếp
import { ActivityLog, BoolTimeline, VideoTimeline } from '../core/timeline.js';
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'];
const VIDEO_EVENTS = ['play', 'playing', 'pause', 'waiting', 'seeked', 'ratechange', 'ended', 'stalled'];
export class BehaviorTracker {
    constructor(opts) {
        this.opts = opts;
        this.activity = new ActivityLog(250);
        this.video = new VideoTimeline();
        this.videoEl = null;
        this.cleanups = [];
        this.videoCleanup = null;
        this.lastPrune = 0;
        this.source = (start, end) => {
            if (this.opts.forceVisible) {
                return { visibleRatio: 1, focusedRatio: 1, active: true, videoPlayingRatio: null, tabSwitches: 0, videoTimeStart: null, videoTimeEnd: null };
            }
            const hasVideo = this.video.hasData;
            const videoPlayingRatio = hasVideo ? this.video.playingRatio(start, end) : null;
            const lastAct = this.activity.lastBefore(end);
            const active = (lastAct != null && lastAct >= end - this.opts.idleMs) || (videoPlayingRatio ?? 0) > 0;
            const sample = {
                visibleRatio: this.visible.ratioTrue(start, end),
                focusedRatio: this.focused.ratioTrue(start, end),
                active,
                videoPlayingRatio,
                tabSwitches: this.visible.fallingEdges(start, end),
                videoTimeStart: hasVideo ? this.video.at(start) : null,
                videoTimeEnd: hasVideo ? this.video.at(end) : null,
            };
            if (start - this.lastPrune > 60000) {
                const before = start - 120000;
                this.visible.prune(before);
                this.focused.prune(before);
                this.activity.prune(before);
                this.video.prune(before);
                this.lastPrune = start;
            }
            return sample;
        };
        this.now = opts.now ?? Date.now;
        const t = this.now();
        const vis = opts.forceVisible ? true : typeof document === 'undefined' || document.visibilityState === 'visible';
        const foc = opts.forceVisible ? true : typeof document === 'undefined' || document.hasFocus();
        this.visible = new BoolTimeline(vis, t);
        this.focused = new BoolTimeline(foc, t);
        this.activity.record(t);
    }
    start() {
        if (this.opts.forceVisible || typeof window === 'undefined')
            return;
        const on = (target, type, fn, opts) => {
            target.addEventListener(type, fn, opts);
            this.cleanups.push(() => target.removeEventListener(type, fn, opts));
        };
        on(document, 'visibilitychange', () => {
            const v = document.visibilityState === 'visible';
            this.visible.set(v, this.now());
            if (!v)
                this.focused.set(false, this.now());
        });
        on(window, 'focus', () => this.focused.set(true, this.now()));
        on(window, 'blur', () => this.focused.set(false, this.now()));
        const act = () => this.activity.record(this.now());
        for (const ev of ACTIVITY_EVENTS)
            on(window, ev, act, { passive: true, capture: true });
    }
    attachVideo(el) {
        this.videoCleanup?.();
        this.videoCleanup = null;
        this.videoEl = el;
        if (!el)
            return;
        const anchor = (e) => {
            const playing = !el.paused && !el.ended && e?.type !== 'waiting' && e?.type !== 'stalled';
            this.video.anchor(this.now(), el.currentTime, playing, el.playbackRate);
        };
        anchor();
        for (const ev of VIDEO_EVENTS)
            el.addEventListener(ev, anchor);
        this.videoCleanup = () => VIDEO_EVENTS.forEach((ev) => el.removeEventListener(ev, anchor));
    }
    /** Neo lại vị trí video định kỳ để tránh trôi do buffer. */
    resyncVideo() {
        const el = this.videoEl;
        if (el)
            this.video.anchor(this.now(), el.currentTime, !el.paused && !el.ended, el.playbackRate);
    }
    stop() {
        this.cleanups.forEach((c) => c());
        this.cleanups = [];
        this.videoCleanup?.();
        this.videoCleanup = null;
    }
}
