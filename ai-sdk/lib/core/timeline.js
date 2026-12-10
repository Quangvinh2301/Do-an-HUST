// AUTO-GENERATED từ frontend/src/ai-engagement/core/timeline.ts — không sửa trực tiếp
/**
 * Cấu trúc dữ liệu thuần để tổng hợp hành vi trình duyệt theo khoảng thời gian bất kỳ.
 * Lý do: khi tab bị ẩn, trình duyệt bóp timer (có thể 1 lần/phút) — bộ tính điểm sẽ chốt
 * các giây bị trễ sau, nên cần truy vấn lại "trong giây X tab có hiển thị không".
 */
export class BoolTimeline {
    constructor(initial, t0) {
        this.changes = [{ t: t0, v: initial }];
    }
    get current() {
        return this.changes[this.changes.length - 1].v;
    }
    set(v, t) {
        if (this.current === v)
            return;
        this.changes.push({ t, v });
    }
    valueAt(t) {
        let v = this.changes[0].v;
        for (const c of this.changes) {
            if (c.t > t)
                break;
            v = c.v;
        }
        return v;
    }
    /** Tỉ lệ thời gian mang giá trị true trong [start, end). */
    ratioTrue(start, end) {
        if (end <= start)
            return this.valueAt(start) ? 1 : 0;
        let total = 0;
        for (let i = 0; i < this.changes.length; i++) {
            const segStart = Math.max(start, i === 0 ? -Infinity : this.changes[i].t);
            const segEnd = Math.min(end, i + 1 < this.changes.length ? this.changes[i + 1].t : Infinity);
            if (segEnd > segStart && this.changes[i].v)
                total += segEnd - segStart;
        }
        return Math.min(1, total / (end - start));
    }
    /** Số lần chuyển true → false trong [start, end) (vd: số lần rời tab). */
    fallingEdges(start, end) {
        let n = 0;
        for (let i = 1; i < this.changes.length; i++) {
            const c = this.changes[i];
            if (c.t >= start && c.t < end && !c.v && this.changes[i - 1].v)
                n++;
        }
        return n;
    }
    prune(before) {
        let keepFrom = 0;
        for (let i = 0; i < this.changes.length; i++)
            if (this.changes[i].t <= before)
                keepFrom = i;
        if (keepFrom > 0)
            this.changes = this.changes.slice(keepFrom);
    }
}
/** Mốc thời gian tương tác (chuột, phím, cuộn, chạm) — đã giới hạn tần suất ghi. */
export class ActivityLog {
    constructor(minGapMs = 250) {
        this.minGapMs = minGapMs;
        this.times = [];
    }
    record(t) {
        const last = this.times[this.times.length - 1];
        if (last == null || t - last >= this.minGapMs)
            this.times.push(t);
    }
    lastBefore(t) {
        for (let i = this.times.length - 1; i >= 0; i--)
            if (this.times[i] <= t)
                return this.times[i];
        return null;
    }
    prune(before) {
        const lastOld = this.lastBefore(before);
        this.times = this.times.filter((x) => x >= before || x === lastOld);
    }
}
/** Nội suy vị trí video theo thời gian thực dựa trên các sự kiện play/pause/seek/ratechange. */
export class VideoTimeline {
    constructor() {
        this.anchors = [];
    }
    anchor(t, time, playing, rate) {
        this.anchors.push({ t, time, playing, rate });
    }
    get hasData() {
        return this.anchors.length > 0;
    }
    at(t) {
        let a = null;
        for (const x of this.anchors) {
            if (x.t > t)
                break;
            a = x;
        }
        if (!a)
            return this.anchors.length ? this.anchors[0].time : null;
        return a.playing ? a.time + ((t - a.t) / 1000) * a.rate : a.time;
    }
    playingRatio(start, end) {
        if (!this.anchors.length)
            return 0;
        const tl = new BoolTimeline(false, -Infinity);
        for (const x of this.anchors)
            tl.set(x.playing, x.t);
        return tl.ratioTrue(start, end);
    }
    prune(before) {
        let keepFrom = 0;
        for (let i = 0; i < this.anchors.length; i++)
            if (this.anchors[i].t <= before)
                keepFrom = i;
        if (keepFrom > 0)
            this.anchors = this.anchors.slice(keepFrom);
    }
}
