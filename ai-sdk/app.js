// Phòng đo mức độ tập trung — trang demo độc lập & công cụ thực nghiệm.
// Logic AI nằm trong ./lib (biên dịch từ frontend/src/ai-engagement — chạy: cd frontend && npm run build:demo).
import { EngagementEngine, windowsToCSV, perfToCSV } from './lib/browser/engine.js';
import {
  mergeConfig, LEVEL_LABEL_VI, computeSindex, computeEface, SATISFACTION_LABEL_VI,
  rotationFromEuler, LEFT_EYE_IDX, RIGHT_EYE_IDX, POSE_LANDMARKS,
} from './lib/core/index.js';

// ======================================================================
// MediaPipe (CDN; tự host: ?mp=/mediapipe&model=/mediapipe/face_landmarker.task)
// ======================================================================
const qs = new URLSearchParams(location.search);
const MP_BASE = qs.get('mp') ?? 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL_URL = qs.get('model') ?? 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let landmarkerPromise = null;
function loadLandmarker() {
  landmarkerPromise ??= (async () => {
    const { FaceLandmarker, FilesetResolver } = await import(`${MP_BASE}/vision_bundle.mjs`);
    const fileset = await FilesetResolver.forVisionTasks(`${MP_BASE}/wasm`);
    const opts = (delegate) => ({
      baseOptions: { modelAssetPath: MODEL_URL, delegate },
      runningMode: 'VIDEO', numFaces: 1, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true,
    });
    try {
      const lm = await FaceLandmarker.createFromOptions(fileset, opts('GPU'));
      lm.__delegate = 'GPU';
      return lm;
    } catch (e) {
      console.warn('GPU lỗi, chuyển CPU', e);
      const lm = await FaceLandmarker.createFromOptions(fileset, opts('CPU'));
      lm.__delegate = 'CPU';
      return lm;
    }
  })();
  landmarkerPromise.catch(() => (landmarkerPromise = null));
  return landmarkerPromise;
}

// ======================================================================
// Tiện ích
// ======================================================================
const $ = (id) => document.getElementById(id);
const show = (el, v = true) => el.classList.toggle('hidden', !v);
const fmt = (v, d = 0) => (v == null || Number.isNaN(v) ? '–' : Number(v).toFixed(d).replace('-', '−'));
const fmtT = (s) => {
  if (s == null || !Number.isFinite(s)) return '--:--';
  const x = Math.max(0, Math.floor(s));
  return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
};
const pct = (v, d = 0) => (v == null ? '–' : `${(v * 100).toFixed(d)} %`);
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const sd = (xs) => {
  const m = mean(xs);
  return xs.length > 1 ? Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1)) : 0;
};
const pctl = (xs, p) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))];
};
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const C = {
  ink: css('--ink'), ink2: css('--ink-2'), ink3: css('--ink-3'), rule: css('--rule'), grid: css('--grid'), accent: css('--accent'),
  yaw: css('--trace-yaw'), pitch: css('--trace-pitch'), roll: css('--trace-roll'), teal: css('--teal'),
  HIGH: css('--high'), REDUCED: css('--mid'), DISTRACTED: css('--low'),
};
const LEVELS = ['HIGH', 'REDUCED', 'DISTRACTED'];
const EXPR_VI = { positive: 'tích cực', neutral: 'trung tính', negative: 'tiêu cực', confused: 'bối rối' };
const SENT_VI = { positive: 'Tích cực', neutral: 'Trung tính', negative: 'Tiêu cực' };

function setChip(id, state, text) {
  const el = $(id);
  el.dataset.state = state;
  el.querySelector('.st-val').textContent = text;
}
function setStep(n, state) {
  $(`step${n}`).dataset.state = state;
}
const setStatus = (html) => ($('status').innerHTML = html);

// ======================================================================
// Trạng thái phiên
// ======================================================================
const S = {
  engine: null, cfg: mergeConfig(), mode: 'webcam', running: false,
  t0: null, frames: [], secs: [], windows: [], perf: [], interventions: 0,
  protocol: null, protoSteps: null, protoTimer: null, summary: null, stars: null, audio: null,
  lastFrame: null, durTimer: null,
};

// ======================================================================
// Trạng thái AI Service
// ======================================================================
async function checkAi() {
  const url = $('aiUrl').value.replace(/\/$/, '');
  try {
    const r = await fetch(`${url}/health`, { cache: 'no-store' });
    const j = await r.json();
    const name = String(j.sentiment_model ?? '');
    if (name.startsWith('lexicon')) setChip('stAi', 'warn', 'bộ dự phòng');
    else setChip('stAi', 'on', name.includes('onnx') ? 'PhoBERT (ONNX)' : 'PhoBERT');
  } catch {
    setChip('stAi', 'err', 'không kết nối');
  }
}
$('aiUrl').addEventListener('change', checkAi);
checkAi();
setInterval(checkAi, 15000);

// ======================================================================
// Hình 2 — lưới điểm mốc & trục tư thế
// ======================================================================
const meshCanvas = $('mesh');
const meshCtx = meshCanvas.getContext('2d');
const viewer = $('viewer');
const tg = { video: $('tgVideo'), mesh: $('tgMesh'), axes: $('tgAxes') };
tg.video.onchange = () => viewer.classList.toggle('no-video', !tg.video.checked);

function viewerMsg(text) {
  $('viewerMsg').textContent = text;
  show($('viewerMsg'), !!text);
}

function drawMesh({ points, width, height, rawPose }) {
  if (meshCanvas.width !== width || meshCanvas.height !== height) {
    meshCanvas.width = width;
    meshCanvas.height = height;
  }
  const ctx = meshCtx;
  ctx.clearRect(0, 0, width, height);
  if (!points) {
    viewerMsg('Không phát hiện khuôn mặt trong khung hình');
    return;
  }
  if (!S.calibrating) viewerMsg('Xử lý cục bộ trên trình duyệt, không lưu ảnh');
  const P = (i) => [points[i].x * width, points[i].y * height];
  const s = Math.max(1.4, width / 420);
  if (tg.mesh.checked) {
    ctx.fillStyle = 'rgba(158, 205, 255, 0.72)';
    for (const p of points) ctx.fillRect(p.x * width - s / 2, p.y * height - s / 2, s, s);
    for (const idx of [LEFT_EYE_IDX, RIGHT_EYE_IDX]) {
      const q = idx.map(P);
      ctx.strokeStyle = '#4fd6c9';
      ctx.lineWidth = s;
      ctx.beginPath();
      q.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.stroke();
      ctx.strokeStyle = '#f2c14e';
      ctx.setLineDash([3 * s, 2 * s]);
      ctx.beginPath();
      [[1, 5], [2, 4], [0, 3]].forEach(([a, b]) => {
        ctx.moveTo(...q[a]);
        ctx.lineTo(...q[b]);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  if (tg.axes.checked && rawPose) {
    const R = rotationFromEuler(rawPose);
    const [ox, oy] = P(POSE_LANDMARKS.noseTip);
    const L = width * 0.16;
    const axes = [
      { j: 0, sign: 1, c: '#ff6b6b', n: 'X' },
      { j: 1, sign: -1, c: '#5bd38c', n: 'Y' },
      { j: 2, sign: -1, c: '#6f9bff', n: 'Z' },
    ];
    ctx.lineWidth = 2.2 * s;
    ctx.font = `600 ${11 * s}px "Be Vietnam Pro", system-ui`;
    for (const a of axes) {
      const ex = ox + a.sign * R[0][a.j] * L;
      const ey = oy + a.sign * R[1][a.j] * L;
      ctx.strokeStyle = a.c;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.fillStyle = a.c;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.6 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ox, oy, 2.6 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function onFrame(f) {
  S.lastFrame = f;
  S.frames.push({
    t: f.t, face: f.facePresent, yaw: f.pose?.yaw ?? null, pitch: f.pose?.pitch ?? null, roll: f.pose?.roll ?? null,
    ear: f.ear ?? null, closed: !!f.eyesClosed,
  });
  if (S.frames.length > 3000) S.frames.splice(0, S.frames.length - 3000);
  const deg = (v) => (v == null ? '–' : `${fmt(v, 1)}°`);
  $('rYaw').textContent = deg(f.pose?.yaw);
  $('rPitch').textContent = deg(f.pose?.pitch);
  $('rRoll').textContent = deg(f.pose?.roll);
  $('rEar').textContent = f.ear != null ? `${fmt(f.ear, 3)} / ${fmt(tau(), 3)}` : '–';
  $('rExpr').textContent = f.expression ? `${EXPR_VI[f.expression]} (${fmt(f.valence, 2)})` : '–';
  $('rQual').textContent = pct(f.quality);
}
const tau = () => S.engine?.calibrationResult?.earThreshold ?? S.cfg.eye.defaultEarThreshold;

// ======================================================================
// Hình 3 — máy ghi đa kênh
// ======================================================================
const poly = $('poly');
const pctx = poly.getContext('2d');
let spanSec = 60;
document.querySelectorAll('input[name="span"]').forEach((r) => (r.onchange = () => (spanSec = Number(r.value))));

function dataEnd() {
  const lf = S.frames.length ? S.frames[S.frames.length - 1].t : 0;
  const ls = S.secs.length ? S.secs[S.secs.length - 1].t + 1000 : 0;
  return Math.max(lf, ls);
}

function drawPoly() {
  const dpr = window.devicePixelRatio || 1;
  const W = poly.clientWidth;
  const showLabels = !!S.protoSteps;
  const ch = [];
  if (showLabels) ch.push({ id: 'label', h: 20 });
  ch.push(
    { id: 'level', h: 20 },
    { id: 'pose', h: 96 },
    { id: 'ear', h: 74 },
    { id: 'sPose', h: 46 },
    { id: 'sEye', h: 46 },
    { id: 'sBehavior', h: 46 },
    { id: 'A', h: 110 },
  );
  let y = 4;
  for (const c of ch) {
    c.y = y;
    y += c.h + 6;
  }
  const axisY = y + 2;
  const H = axisY + 32;
  if (poly.width !== Math.round(W * dpr) || poly.height !== Math.round(H * dpr)) {
    poly.width = Math.round(W * dpr);
    poly.height = Math.round(H * dpr);
    poly.style.height = `${H}px`;
  }
  const ctx = pctx;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const font = (w, px) => `${w} ${px}px "Be Vietnam Pro", system-ui, sans-serif`;

  const GUT = Math.min(170, W * 0.24);
  const RP = 10;
  const x0 = GUT;
  const x1 = W - RP;
  const live = S.running && S.mode === 'webcam';
  const tEnd = live ? Date.now() : dataEnd() || Date.now();
  const tStart = tEnd - spanSec * 1000;
  const X = (t) => x0 + ((t - tStart) / (tEnd - tStart)) * (x1 - x0);
  const lastSec = S.secs[S.secs.length - 1];

  // khung nền + lưới cửa sổ 10 giây
  ctx.fillStyle = '#fbfcfd';
  ctx.fillRect(x0, 0, x1 - x0, axisY);
  const t0 = S.t0 ?? (S.frames[0]?.t ?? tStart);
  const k0 = Math.ceil((tStart - t0) / 10000);
  ctx.font = font(500, 10.5);
  for (let k = k0; t0 + k * 10000 <= tEnd; k++) {
    const t = t0 + k * 10000;
    const xx = Math.round(X(t)) + 0.5;
    ctx.strokeStyle = k >= 0 ? '#d9e0e8' : C.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xx, 0);
    ctx.lineTo(xx, axisY);
    ctx.stroke();
    ctx.fillStyle = C.ink3;
    ctx.textAlign = 'center';
    if (k >= 0) {
      ctx.fillText(fmtT((t - t0) / 1000), xx, axisY + 13);
      const xm = X(t + 5000);
      if (xm > x0 + 10 && xm < x1 - 10) ctx.fillText(`W${k}`, xm, axisY + 26);
    }
  }
  ctx.textAlign = 'left';

  const gutter = (c, name, sub, val, valColor) => {
    ctx.fillStyle = C.ink;
    ctx.font = font(600, 12);
    ctx.fillText(name, 4, c.y + 13);
    if (sub) {
      ctx.fillStyle = C.ink3;
      ctx.font = font(400, 10.5);
      ctx.fillText(sub, 4, c.y + 27);
    }
    if (val != null && c.h >= 40) {
      ctx.fillStyle = valColor ?? C.ink;
      ctx.font = font(700, 14);
      ctx.fillText(val, 4, c.y + Math.min(c.h - 6, 46));
    }
    ctx.strokeStyle = C.grid;
    ctx.beginPath();
    ctx.moveTo(0, c.y + c.h + 3);
    ctx.lineTo(W, c.y + c.h + 3);
    ctx.stroke();
  };
  const Ymap = (c, lo, hi) => (v) => c.y + c.h - ((v - lo) / (hi - lo)) * c.h;
  const hline = (yy, color, dash = []) => {
    ctx.strokeStyle = color;
    ctx.setLineDash(dash);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, Math.round(yy) + 0.5);
    ctx.lineTo(x1, Math.round(yy) + 0.5);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  const trace = (pts, key, Yf, color, width = 1.6, gapMs = 450) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    let prev = null;
    for (const p of pts) {
      const v = p[key];
      if (p.t < tStart - 1000 || v == null) {
        prev = null;
        continue;
      }
      const xx = X(p.t);
      const yy = Yf(v);
      if (prev && p.t - prev.t <= gapMs) ctx.lineTo(xx, yy);
      else ctx.moveTo(xx, yy);
      prev = p;
    }
    ctx.stroke();
  };
  const stepTrace = (key, Yf, color) => {
    ctx.beginPath();
    let open = false;
    for (const s of S.secs) {
      if (s.t + 1000 < tStart) continue;
      const v = s[key];
      if (v == null) {
        open = false;
        continue;
      }
      const yy = Yf(v);
      if (!open) ctx.moveTo(Math.max(x0, X(s.t)), yy);
      else ctx.lineTo(Math.max(x0, X(s.t)), yy);
      ctx.lineTo(X(s.t + 1000), yy);
      open = true;
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  };

  ctx.save();
  for (const c of ch) {
    if (c.id === 'label') {
      gutter(c, 'Nhãn thật', null);
      for (const st of S.protoSteps) {
        const xa = Math.max(x0, X(st.start));
        const xb = Math.min(x1, X(st.end));
        if (xb <= xa) continue;
        ctx.fillStyle = C[st.label];
        ctx.globalAlpha = 0.85;
        ctx.fillRect(xa, c.y + 2, xb - xa - 1, c.h - 4);
        ctx.globalAlpha = 1;
        if (xb - xa > 70) {
          ctx.fillStyle = '#fff';
          ctx.font = font(600, 10.5);
          ctx.fillText(st.short, xa + 5, c.y + 14);
        }
      }
    } else if (c.id === 'level') {
      gutter(c, 'Mức dự đoán', null);
      for (const w of S.windows) {
        const xa = Math.max(x0, X(w.startedAt));
        const xb = Math.min(x1, X(w.endedAt));
        if (xb <= xa) continue;
        ctx.fillStyle = C[w.level];
        ctx.fillRect(xa, c.y + 2, xb - xa - 1, c.h - 4);
        if (xb - xa > 40) {
          ctx.fillStyle = '#fff';
          ctx.font = font(700, 10.5);
          ctx.fillText(fmt(w.ascore), xa + 5, c.y + 14);
        }
      }
    } else if (c.id === 'pose') {
      const lf = S.lastFrame;
      gutter(c, 'Tư thế đầu', 'độ, sau hiệu chỉnh', lf?.pose ? `${fmt(lf.pose.yaw)}° / ${fmt(lf.pose.pitch)}°` : null);
      const Yf = Ymap(c, -60, 60);
      ctx.fillStyle = '#eef4ea';
      ctx.fillRect(x0, Yf(S.cfg.pose.yawOk), x1 - x0, Yf(-S.cfg.pose.yawOk) - Yf(S.cfg.pose.yawOk));
      hline(Yf(0), C.rule);
      [S.cfg.pose.yawMax, -S.cfg.pose.yawMax].forEach((v) => hline(Yf(v), '#e3c7c7', [4, 4]));
      trace(S.frames, 'roll', Yf, C.roll, 1);
      trace(S.frames, 'pitch', Yf, C.pitch, 1.6);
      trace(S.frames, 'yaw', Yf, C.yaw, 1.8);
      ctx.font = font(500, 10.5);
      [['yaw', C.yaw], ['pitch', C.pitch], ['roll', C.roll]].forEach(([n, col], i) => {
        ctx.fillStyle = col;
        ctx.fillRect(4 + i * 46, c.y + c.h - 9, 10, 3);
        ctx.fillText(n, 17 + i * 46, c.y + c.h - 4);
      });
      ctx.fillStyle = C.ink3;
      ctx.fillText(`±${S.cfg.pose.yawMax}°`, x1 - 34, Yf(S.cfg.pose.yawMax) - 3);
    } else if (c.id === 'ear') {
      const lf = S.lastFrame;
      gutter(c, 'EAR', 'độ mở mắt', lf?.ear != null ? fmt(lf.ear, 3) : null, lf?.eyesClosed ? C.DISTRACTED : C.teal);
      const Yf = Ymap(c, 0, 0.45);
      const th = tau();
      ctx.fillStyle = '#f8ecec';
      ctx.fillRect(x0, Yf(th), x1 - x0, Yf(0) - Yf(th));
      hline(Yf(th), C.DISTRACTED, [5, 4]);
      ctx.fillStyle = C.DISTRACTED;
      ctx.font = font(600, 10.5);
      ctx.fillText(`τ = ${fmt(th, 3)}`, x1 - 70, Yf(th) - 4);
      trace(S.frames, 'ear', Yf, C.teal, 1.6);
    } else if (c.id === 'sPose' || c.id === 'sEye' || c.id === 'sBehavior') {
      const names = { sPose: ['S_pose', 'hướng đầu × mắt mở'], sEye: ['S_eye', 'mắt mở trong vùng nhìn'], sBehavior: ['S_beh', 'tab, focus, tương tác'] };
      const colors = { sPose: C.yaw, sEye: C.teal, sBehavior: '#6a5acd' };
      gutter(c, names[c.id][0], names[c.id][1], lastSec?.[c.id] != null ? fmt(lastSec[c.id], 2) : null, colors[c.id]);
      const Yf = Ymap(c, -0.05, 1.08);
      hline(Yf(1), C.grid);
      hline(Yf(0), C.rule);
      stepTrace(c.id, Yf, colors[c.id]);
    } else if (c.id === 'A') {
      gutter(c, 'A(t)', 'điểm tập trung, %', lastSec ? `${fmt(lastSec.rolling)} %` : null, lastSec ? C[level(lastSec.rolling)] : C.ink);
      const Yf = Ymap(c, 0, 100);
      const bands = [[0, 40, '#f7e7e7'], [40, 75, '#f8f0de'], [75, 100, '#e6f1ea']];
      for (const [lo, hi, col] of bands) {
        ctx.fillStyle = col;
        ctx.fillRect(x0, Yf(hi), x1 - x0, Yf(lo) - Yf(hi));
      }
      hline(Yf(40), C.DISTRACTED, [5, 4]);
      hline(Yf(75), C.HIGH, [5, 4]);
      ctx.font = font(500, 10.5);
      ctx.fillStyle = C.ink3;
      ctx.fillText('75', x1 - 18, Yf(75) - 3);
      ctx.fillText('40', x1 - 18, Yf(40) - 3);
      const pts = S.secs.map((s) => ({ t: s.t + 500, a: s.ascore, r: s.rolling }));
      trace(pts, 'a', Yf, '#9fb3cc', 1, 1600);
      trace(pts, 'r', Yf, C.accent, 2.4, 1600);
      ctx.font = font(500, 10.5);
      ctx.fillStyle = '#9fb3cc';
      ctx.fillRect(4, c.y + c.h - 22, 10, 3);
      ctx.fillText('từng giây', 17, c.y + c.h - 17);
      ctx.fillStyle = C.accent;
      ctx.fillRect(4, c.y + c.h - 9, 10, 3);
      ctx.fillText('trượt 10 s', 17, c.y + c.h - 4);
    }
  }
  ctx.restore();

  // vạch "hiện tại"
  if (live) {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1 - 0.5, 0);
    ctx.lineTo(x1 - 0.5, axisY);
    ctx.stroke();
  }
  if (!S.frames.length && !S.secs.length) {
    ctx.fillStyle = C.ink3;
    ctx.font = font(500, 13);
    ctx.textAlign = 'center';
    ctx.fillText('Chưa có tín hiệu — khởi động camera và bắt đầu ghi', (x0 + x1) / 2, axisY / 2);
    ctx.textAlign = 'left';
  }
}
const level = (v) => (v >= S.cfg.thresholds.high ? 'HIGH' : v < S.cfg.thresholds.low ? 'DISTRACTED' : 'REDUCED');
setInterval(drawPoly, 100);
window.addEventListener('resize', drawPoly);

// ======================================================================
// Phương trình 1 & thanh mức
// ======================================================================
function onSecond(s) {
  if (S.t0 == null || s.t < S.t0) S.t0 = s.t;
  S.secs.push(s);
  if (S.secs.length > 3600) S.secs.shift();
  const v = (x) => `<span class="num">${fmt(x, 2)}</span>`;
  const w = S.cfg.weights;
  if (s.sPose == null) {
    $('eqSub').innerHTML = `= 100 · <var>S</var><sub>beh</sub> = 100 × ${v(s.sBehavior)}`;
    $('modeTag').textContent = 'Chỉ tín hiệu hành vi';
  } else {
    const q = Math.min(1, (s.quality ?? 1) / S.cfg.vision.minQualityForFullWeight);
    const w1 = w.pose * q, w2 = w.eye * q, w3 = w.behavior;
    const den = w1 + w2 + w3;
    const body = `${fmt(w1, 2)} × ${v(s.sPose)} + ${fmt(w2, 2)} × ${v(s.sEye)} + ${fmt(w3, 2)} × ${v(s.sBehavior)}`;
    $('eqSub').innerHTML = Math.abs(den - 1) < 1e-6 ? `= ${body}` : `= (${body}) / ${fmt(den, 2)}`;
    $('modeTag').textContent = q < 1 ? `Đa phương thức, q = ${fmt(q, 2)}` : 'Đa phương thức';
  }
  $('eqVal').textContent = fmt(s.ascore, 1);
  $('eqRoll').textContent = fmt(s.rolling, 1);
  $('scaleMark').style.left = `calc(${Math.max(0, Math.min(100, s.rolling))}% - 1.5px)`;
}

function onState(st) {
  show($('indicator'));
  $('indDot').style.background = C[st.level];
  $('indLevel').textContent = LEVEL_LABEL_VI[st.level];
  $('indScore').textContent = `${Math.round(st.rolling)} %`;
  const need = S.cfg.lowStreakSecondsToTrigger;
  $('streakVal').textContent = `${st.lowStreakSeconds} / ${need} s`;
  $('streakFill').style.width = `${Math.min(100, (100 * st.lowStreakSeconds) / need)}%`;
}

// ======================================================================
// Bảng 1, thống kê, ma trận nhầm lẫn
// ======================================================================
function onWindow(w) {
  S.windows.push(w);
  const body = $('winBody');
  body.querySelector('.empty-row')?.remove();
  const tr = document.createElement('tr');
  if (w.label && w.label !== w.level) tr.className = 'mismatch';
  const lv = (l) => `<span class="lv lv-${l}">${LEVEL_LABEL_VI[l]}</span>`;
  tr.innerHTML = [
    w.index, fmtT((w.startedAt - S.t0) / 1000), fmt(w.sPose, 2), fmt(w.sEye, 2), fmt(w.sBehavior, 2), `<b>${fmt(w.ascore, 1)}</b>`, lv(w.level),
    w.facePresentRatio == null ? '–' : pct(w.facePresentRatio), fmt(w.perclos, 2), `${fmt(w.hiddenSeconds, 1)} s`, fmt(w.valenceMean, 2),
    fmt(w.fps, 1), w.label ? lv(w.label) : '',
  ].map((c) => `<td>${c}</td>`).join('');
  body.prepend(tr);
  $('winCount').textContent = `${S.windows.length} cửa sổ`;
  updateStats();
  updateConfusion();
}

function updateStats() {
  const ws = S.windows;
  const n = ws.length;
  $('sN').textContent = n;
  const a = ws.map((w) => w.ascore);
  $('sMean').textContent = n ? `${fmt(mean(a), 1)} ± ${fmt(sd(a), 1)}` : '–';
  const cnt = { HIGH: 0, REDUCED: 0, DISTRACTED: 0 };
  ws.forEach((w) => (cnt[w.level] += 1));
  const p = (k) => (n ? cnt[k] / n : 0);
  document.querySelector('.d-high').style.width = `${100 * p('HIGH')}%`;
  document.querySelector('.d-mid').style.width = `${100 * p('REDUCED')}%`;
  document.querySelector('.d-low').style.width = `${100 * p('DISTRACTED')}%`;
  $('pHigh').textContent = n ? pct(p('HIGH')) : '–';
  $('pMid').textContent = n ? pct(p('REDUCED')) : '–';
  $('pLow').textContent = n ? pct(p('DISTRACTED')) : '–';
  const per = ws.map((w) => w.perclos).filter((x) => x != null);
  $('sPerclos').textContent = per.length ? pct(mean(per), 1) : '–';
  const minutes = n ? (ws[n - 1].endedAt - ws[0].startedAt) / 60000 : 0;
  $('sBlink').textContent = minutes > 0 ? `${fmt(ws.reduce((s, w) => s + w.blinkCount, 0) / minutes, 1)} lần/phút` : '–';
  $('sTab').textContent = n ? `${ws.reduce((s, w) => s + w.tabSwitches, 0)} lần / ${fmt(ws.reduce((s, w) => s + w.hiddenSeconds, 0), 0)} s` : '–';
  $('sInt').textContent = S.interventions;
  const perf = S.perf;
  if (perf.length) {
    const fps = perf.map((x) => x.fps).filter((x) => x > 0);
    $('sFps').textContent = `${fmt(mean(fps), 1)} / ${fmt(pctl(perf.map((x) => x.capacityFps), 50), 0)} FPS`;
    $('sLat').textContent = `${fmt(mean(perf.map((x) => x.latencyMs)), 1)} / ${fmt(pctl(perf.map((x) => x.latencyP95), 95), 1)} ms`;
  }
}

function updateConfusion() {
  const ws = S.windows.filter((w) => w.label);
  show($('cmEmpty'), !ws.length);
  show($('cmBox'), !!ws.length);
  if (!ws.length) return;
  $('cmN').textContent = `n = ${ws.length}`;
  const M = LEVELS.map(() => LEVELS.map(() => 0));
  ws.forEach((w) => (M[LEVELS.indexOf(w.label)][LEVELS.indexOf(w.level)] += 1));
  const short = { HIGH: 'Cao', REDUCED: 'Giảm', DISTRACTED: 'Mất' };
  let html = `<tr><th></th><th></th><th colspan="3" class="axis">Dự đoán</th></tr><tr><th></th><th></th>${LEVELS.map((l) => `<th>${short[l]}</th>`).join('')}</tr>`;
  LEVELS.forEach((lt, i) => {
    const rowSum = M[i].reduce((a, b) => a + b, 0) || 1;
    html += `<tr>${i === 0 ? '<th rowspan="3" class="axis rot">Nhãn thật</th>' : ''}<th class="rot">${short[lt]}</th>`;
    LEVELS.forEach((lp, j) => {
      const r = M[i][j] / rowSum;
      const base = i === j ? [46, 125, 79] : [179, 58, 58];
      const bg = M[i][j] ? `rgba(${base.join(',')},${0.12 + 0.75 * r})` : '#f3f5f8';
      const fg = r > 0.55 ? '#fff' : C.ink;
      html += `<td style="background:${bg};color:${fg}" title="${M[i][j]} cửa sổ (${Math.round(r * 100)} % của hàng)">${M[i][j]}</td>`;
    });
    html += '</tr>';
  });
  $('cm').innerHTML = html;
  const total = ws.length;
  const correct = LEVELS.reduce((a, _, i) => a + M[i][i], 0);
  const f1s = LEVELS.map((_, k) => {
    const tp = M[k][k];
    const fp = LEVELS.reduce((a, __, i) => a + (i !== k ? M[i][k] : 0), 0);
    const fn = LEVELS.reduce((a, __, j) => a + (j !== k ? M[k][j] : 0), 0);
    const support = tp + fn;
    const predicted = tp + fp;
    if (!support && !predicted) return null;
    return tp ? (2 * tp) / (2 * tp + fp + fn) : 0;
  }).filter((x) => x != null);
  const d = 2;
  const tp = M[d][d];
  const fp = M[0][d] + M[1][d];
  const fn = M[d][0] + M[d][1];
  $('mAcc').textContent = pct(correct / total, 1);
  $('mF1').textContent = pct(mean(f1s), 1);
  $('mBin').textContent = tp + fp + fn ? pct((2 * tp) / (2 * tp + fp + fn), 1) : '–';
}

function onPerf(p) {
  S.perf.push(p);
  if (S.perf.length > 3600) S.perf.shift();
  updateStats();
}

// ======================================================================
// Kịch bản thực nghiệm
// ======================================================================
function buildProtocol(stepSec) {
  const st = (id, label, short, text) => ({ id, label, short, text, sec: stepSec });
  return [
    st('nhin_thang', 'HIGH', 'Nhìn thẳng', 'Nhìn thẳng màn hình, xem bài như bình thường'),
    st('quay_ngang', 'DISTRACTED', 'Quay ngang', 'Quay đầu sang trái hoặc phải, nhìn ra ngoài màn hình'),
    st('nhin_thang_2', 'HIGH', 'Nhìn thẳng', 'Nhìn lại màn hình'),
    st('cui_dien_thoai', 'DISTRACTED', 'Điện thoại', 'Cúi xuống dùng điện thoại'),
    st('ghi_chep', 'REDUCED', 'Ghi chép', 'Thỉnh thoảng cúi ghi chép rồi nhìn lại màn hình'),
    st('nham_mat', 'DISTRACTED', 'Nhắm mắt', 'Nhắm mắt như đang buồn ngủ'),
    st('nhin_thang_3', 'HIGH', 'Nhìn thẳng', 'Mở mắt, nhìn thẳng màn hình'),
    st('chuyen_tab', 'DISTRACTED', 'Chuyển tab', 'Chuyển sang tab khác (Ctrl+Tab), quay lại khi nghe tiếng bíp'),
    st('roi_cho', 'DISTRACTED', 'Rời chỗ', 'Rời khỏi chỗ ngồi, ra khỏi khung hình'),
    st('nhin_thang_4', 'HIGH', 'Nhìn thẳng', 'Quay lại, nhìn thẳng màn hình'),
  ];
}

function renderProtoList(curIdx = -1) {
  const stepSec = Math.max(10, Math.round((Number($('stepSec').value) || 20) / 10) * 10);
  const steps = S.protocol?.steps ?? buildProtocol(stepSec);
  $('protoList').innerHTML = steps
    .map((s, i) => `<li class="${i < curIdx ? 'past' : i === curIdx ? 'cur' : ''}">${s.text}<span class="lab lv lv-${s.label}">${LEVEL_LABEL_VI[s.label]}</span></li>`)
    .join('');
}
$('stepSec').addEventListener('change', () => renderProtoList());
renderProtoList();

function protocolStepAt(t) {
  const P = S.protocol;
  if (!P) return null;
  let start = P.start;
  for (let i = 0; i < P.steps.length; i++) {
    const end = start + P.steps[i].sec * 1000;
    if (t >= start && t < end) return { i, step: P.steps[i], remain: (end - t) / 1000 };
    start = end;
  }
  return null;
}
function labeler(s, e) {
  const hit = protocolStepAt((s + e) / 2);
  return hit ? { label: hit.step.label, scenario: hit.step.id } : null;
}
function beep(freq = 880) {
  try {
    const ctx = S.audio;
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = freq;
    g.gain.value = 0.15;
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.25);
  } catch {}
}
function runProtocolUI() {
  let lastIdx = -1;
  const P = S.protocol;
  let t = P.start;
  S.protoSteps = P.steps.map((s) => {
    const o = { ...s, start: t, end: t + s.sec * 1000 };
    t = o.end;
    return o;
  });
  $('pbSeg').innerHTML = P.steps.map(() => '<span></span>').join('');
  show($('protocolBanner'));
  S.protoTimer = setInterval(() => {
    const hit = protocolStepAt(Date.now());
    if (!hit) {
      clearInterval(S.protoTimer);
      show($('protocolBanner'), false);
      beep(660);
      stopSession('Đã hoàn tất kịch bản thực nghiệm. Xuất “Cửa sổ (CSV)” để đánh giá bằng experiments/evaluate_attention.py.');
      return;
    }
    if (hit.i !== lastIdx) {
      lastIdx = hit.i;
      beep();
      renderProtoList(hit.i);
      [...$('pbSeg').children].forEach((el, i) => (el.className = i < hit.i ? 'past' : i === hit.i ? 'cur' : ''));
    }
    $('pbStep').textContent = `Bước ${hit.i + 1} / ${P.steps.length}`;
    $('pbLabel').textContent = `Nhãn: ${LEVEL_LABEL_VI[hit.step.label]}`;
    $('pbText').textContent = hit.step.text;
    $('pbCount').textContent = Math.ceil(hit.remain);
  }, 200);
}

// ======================================================================
// Mini Quiz / cảnh báo
// ======================================================================
const QUIZ = [
  { q: 'In IELTS Listening, what should you do BEFORE each recording starts?', o: ['Write your answers on the answer sheet', 'Read the questions and predict the answers', 'Check the spelling of every word', 'Skip to the next section'], c: 1, e: 'Đọc trước câu hỏi để đoán loại thông tin cần nghe.' },
  { q: 'Which word is a synonym of “significant”?', o: ['minor', 'considerable', 'temporary', 'ordinary'], c: 1, e: '“Significant” ≈ “considerable” (đáng kể).' },
  { q: 'In Reading “True / False / Not Given”, choose NOT GIVEN when…', o: ['the passage contradicts the statement', 'the passage agrees with the statement', 'there is no information about the statement', 'the statement uses a synonym'], c: 2, e: 'NOT GIVEN: bài đọc không có thông tin để khẳng định hay phủ định.' },
  { q: 'Which linking phrase introduces a CONTRAST?', o: ['In addition', 'As a result', 'On the other hand', 'For instance'], c: 2, e: '“On the other hand” nêu ý đối lập.' },
];

function onIntervention({ mode }) {
  S.interventions += 1;
  updateStats();
  if (mode === 'warning') {
    S.engine.interventionHandled();
    show($('toast'));
    setTimeout(() => show($('toast'), false), 6000);
    return;
  }
  $('lesson').pause();
  S.engine.setQuizActive(true);
  $('quizSec').textContent = S.cfg.lowStreakSecondsToTrigger;
  const item = QUIZ[Math.floor(Math.random() * QUIZ.length)];
  $('quizQ').textContent = item.q;
  $('quizExp').textContent = '';
  show($('quizActions'), false);
  const box = $('quizOpts');
  box.innerHTML = '';
  item.o.forEach((text, i) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.textContent = `${String.fromCharCode(65 + i)}. ${text}`;
    b.onclick = () => {
      [...box.children].forEach((c, j) => {
        c.disabled = true;
        if (j === item.c) c.classList.add('correct');
        else if (j === i) c.classList.add('wrong');
      });
      $('quizExp').textContent = (i === item.c ? 'Chính xác. ' : 'Chưa đúng. ') + item.e;
      show($('quizActions'));
      $('quizActions').querySelector('button').focus();
    };
    box.appendChild(b);
  });
  show($('quizOverlay'));
  box.querySelector('button')?.focus();
}

$('quizActions').addEventListener('click', (e) => {
  const act = e.target?.dataset?.act;
  if (!act) return;
  const v = $('lesson');
  if (act === 'rewind') v.currentTime = Math.max(0, v.currentTime - 30);
  if (act === 'slower') v.playbackRate = Math.max(0.5, Math.round((v.playbackRate - 0.1) * 10) / 10);
  show($('quizOverlay'), false);
  S.engine.interventionHandled();
  if (v.src) v.play().catch(() => {});
});

// ======================================================================
// Điều khiển phiên
// ======================================================================
$('sourceMode').onchange = (e) => {
  S.mode = e.target.value;
  show($('analysisFileWrap'), S.mode === 'file');
  viewer.classList.toggle('mirror', S.mode === 'webcam');
};
viewer.classList.add('mirror');

$('lessonFile').onchange = (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  $('lesson').src = URL.createObjectURL(f);
  show($('lesson'));
  show($('lessonEmpty'), false);
};

function readConfig() {
  return mergeConfig({
    lowStreakSecondsToTrigger: Number($('streakSec').value) || 30,
    vision: { targetFps: Number($('targetFps').value) || 10, headPoseMethod: $('poseMethod').value },
  });
}

function renderParams() {
  const c = S.cfg;
  const rows = [
    ['Trọng số w₁, w₂, w₃', `${c.weights.pose}, ${c.weights.eye}, ${c.weights.behavior}`],
    ['Ngưỡng mức cao / mất tập trung', `${c.thresholds.high} / ${c.thresholds.low} %`],
    ['Cửa sổ ghi / trượt', `${c.windowSeconds} / ${c.rollingSeconds} s`],
    ['Thời gian kích hoạt can thiệp', `${c.lowStreakSecondsToTrigger} s`],
    ['Thời gian chờ sau can thiệp', `${c.interventionCooldownSeconds} s`],
    ['Yaw chấp nhận / tối đa', `${c.pose.yawOk}° / ${c.pose.yawMax}°`],
    ['Pitch chấp nhận / tối đa', `${c.pose.pitchOk}° / ${c.pose.pitchMax}°`],
    ['Roll chấp nhận / tối đa', `${c.pose.rollOk}° / ${c.pose.rollMax}°`],
    ['EAR: hệ số ngưỡng cá nhân', `${c.eye.calibratedRatio}`],
    ['Ngưỡng chớp mắt', `${c.eye.blinkMaxMs} ms`],
    ['FPS xử lý mục tiêu', `${c.vision.targetFps}`],
    ['Phương pháp tư thế đầu', c.vision.headPoseMethod === 'posit' ? 'POSIT (PnP)' : 'ma trận MediaPipe'],
  ];
  $('params').innerHTML = rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('');
  $('cfgVer').textContent = c.version;
}
['streakSec', 'targetFps', 'poseMethod'].forEach((id) => $(id).addEventListener('change', () => {
  if (!S.running) {
    S.cfg = readConfig();
    renderParams();
  }
}));
renderParams();

$('btnInit').onclick = async () => {
  $('btnInit').disabled = true;
  $('issues').innerHTML = '';
  try {
    S.engine?.stop();
    S.cfg = readConfig();
    renderParams();
    const cameraEnabled = $('cameraEnabled').checked;
    const cam = $('cam');
    if (S.mode === 'file') {
      const f = $('analysisFile').files?.[0];
      if (!f) throw new Error('Chọn video cần phân tích ở mục Cấu hình phiên đo.');
      cam.srcObject = null;
      cam.src = URL.createObjectURL(f);
      cam.muted = true;
      await new Promise((r) => (cam.readyState >= 2 ? r() : cam.addEventListener('loadeddata', r, { once: true })));
    }
    let landmarker = null;
    if (cameraEnabled) {
      setChip('stMp', 'busy', 'đang nạp');
      setStatus('Đang nạp MediaPipe Face Landmarker…');
      landmarker = await loadLandmarker();
      setChip('stMp', 'on', `sẵn sàng (${landmarker.__delegate ?? 'GPU'})`);
    } else {
      setChip('stMp', 'off', 'không dùng');
    }
    S.engine = new EngagementEngine({
      landmarker, cameraVideo: cam, lessonVideo: $('lesson'), contentType: $('contentType').value,
      cameraEnabled, config: S.cfg, sourceMode: S.mode, labeler,
    });
    S.engine.on('frame', onFrame);
    S.engine.on('landmarks', drawMesh);
    S.engine.on('second', onSecond);
    S.engine.on('state', onState);
    S.engine.on('window', onWindow);
    S.engine.on('perf', onPerf);
    S.engine.on('intervention', onIntervention);
    S.engine.on('ended', () => stopSession('Đã phân tích hết video.'));
    S.engine.on('error', (e) => console.warn(e));
    if (cameraEnabled && S.mode === 'webcam') {
      setChip('stCam', 'busy', 'xin quyền');
      await S.engine.startCamera();
      setChip('stCam', 'on', `${cam.videoWidth}×${cam.videoHeight}`);
    } else if (S.mode === 'file') {
      setChip('stCam', 'on', 'video ghi sẵn');
    } else {
      setChip('stCam', 'off', 'không dùng');
      viewerMsg('Chế độ không dùng camera');
    }
    S.frames = [];
    S.secs = [];
    S.t0 = null;
    setStep(1, 'done');
    setStep(2, cameraEnabled ? 'active' : 'done');
    setStep(3, cameraEnabled ? 'idle' : 'active');
    setStep(4, 'idle');
    $('btnCalib').disabled = !cameraEnabled;
    $('btnStart').disabled = false;
    setStatus(cameraEnabled ? 'Camera sẵn sàng. Hãy hiệu chỉnh trước khi ghi để có tư thế chuẩn và ngưỡng EAR riêng.' : 'Sẵn sàng ghi, chỉ dùng tín hiệu hành vi trình duyệt.');
  } catch (e) {
    console.error(e);
    const denied = e?.name === 'NotAllowedError';
    setStatus(`<span style="color:var(--low)">${denied ? 'Trình duyệt đã chặn quyền camera. Bấm biểu tượng camera trên thanh địa chỉ để cho phép, rồi khởi động lại.' : `Lỗi: ${e.message ?? e}`}</span>`);
    if (denied) setChip('stCam', 'err', 'bị chặn');
    if (String(e.message ?? '').includes('import') || String(e).includes('fetch')) setChip('stMp', 'err', 'không tải được');
    $('btnInit').disabled = false;
  }
};

$('btnCalib').onclick = async () => {
  $('btnCalib').disabled = true;
  $('btnStart').disabled = true;
  show($('calibProg'));
  S.calibrating = true;
  viewerMsg('Đang hiệu chỉnh: nhìn thẳng vào màn hình');
  setStatus('Đang hiệu chỉnh…');
  const cam = $('cam');
  if (S.mode === 'file') await cam.play();
  try {
    const { calibration: k, quality } = await S.engine.calibrate(5, (p) => ($('calibFill').style.width = `${Math.round(p * 100)}%`));
    if (S.mode === 'file') {
      cam.pause();
      cam.currentTime = 0;
    }
    setStatus(
      `Hiệu chỉnh xong từ ${k.samples} khung hình. Tư thế chuẩn: yaw ${fmt(k.poseOffset.yaw, 1)}°, pitch ${fmt(k.poseOffset.pitch, 1)}°. ` +
        `EAR mở mắt ${fmt(k.earBaseline, 3)}, ngưỡng nhắm mắt τ = ${fmt(k.earThreshold, 3)}.`,
    );
    $('issues').innerHTML = quality.ok
      ? '<div class="ok">Chất lượng tín hiệu tốt.</div>'
      : quality.issues.map((i) => `<div class="issue">${i}</div>`).join('');
    setStep(2, 'done');
    setStep(3, 'active');
  } catch (e) {
    setStatus(`<span style="color:var(--low)">${e.message}</span>`);
  } finally {
    S.calibrating = false;
    show($('calibProg'), false);
    $('btnCalib').disabled = false;
    $('btnStart').disabled = false;
  }
};

$('btnStart').onclick = async () => {
  $('btnStart').disabled = true;
  $('btnCalib').disabled = true;
  $('btnStop').disabled = false;
  S.frames = [];
  S.secs = [];
  S.windows = [];
  S.perf = [];
  S.interventions = 0;
  S.protoSteps = null;
  S.t0 = Date.now();
  $('winBody').innerHTML = '<tr class="empty-row"><td colspan="13">Đang ghi… cửa sổ đầu tiên xuất hiện sau 10 giây.</td></tr>';
  updateStats();
  updateConfusion();
  S.audio = new (window.AudioContext || window.webkitAudioContext)();
  if (S.mode === 'file') {
    const cam = $('cam');
    cam.currentTime = 0;
    await cam.play();
    S.t0 = null;
  }
  S.engine.start();
  S.running = true;
  setStep(2, 'done');
  setStep(3, 'running');
  setStep(4, 'active');
  if ($('useProtocol').checked && S.mode === 'webcam') {
    const stepSec = Math.max(10, Math.round((Number($('stepSec').value) || 20) / 10) * 10);
    S.protocol = { start: Date.now(), steps: buildProtocol(stepSec) };
    runProtocolUI();
  }
  if ($('lesson').src) $('lesson').play().catch(() => {});
  const startWall = Date.now();
  S.durTimer = setInterval(() => ($('statDur').textContent = fmtT((Date.now() - startWall) / 1000)), 1000);
  setStatus('Đang ghi tín hiệu.');
};

$('btnStop').onclick = () => stopSession();

function stopSession(msg) {
  if (!S.engine || !S.running) return;
  clearInterval(S.protoTimer);
  clearInterval(S.durTimer);
  show($('protocolBanner'), false);
  $('lesson').pause();
  if (S.mode === 'file') $('cam').pause();
  S.summary = S.engine.stop();
  S.running = false;
  meshCtx.clearRect(0, 0, meshCanvas.width, meshCanvas.height);
  setChip('stCam', 'off', 'đã giải phóng');
  viewerMsg('Đã dừng ghi, camera đã được giải phóng');
  $('btnStop').disabled = true;
  $('btnInit').disabled = false;
  $('btnInit').textContent = 'Khởi động lại';
  setStep(3, 'done');
  setStep(4, 'done');
  setStep(1, 'active');
  const s = S.summary;
  setStatus(`${msg ?? 'Đã dừng ghi.'} ${s.windows.length} cửa sổ, Ascore trung bình ${fmt(s.avgAscore, 1)} %.`);
  updateStats();
  if (!S.protocol && S.mode === 'webcam') openFeedback();
  S.protocol = null;
  renderProtoList();
}

// ======================================================================
// Phản hồi & Chỉ số hài lòng
// ======================================================================
function openFeedback() {
  S.stars = null;
  $('comment').value = '';
  show($('fbForm'));
  show($('fbResult'), false);
  $('fbSummary').textContent = `Phiên đo ${fmtT(S.summary.durationSec)}, điểm tập trung trung bình ${fmt(S.summary.avgAscore, 0)} %.`;
  const box = $('stars');
  box.innerHTML = '';
  for (let n = 1; n <= 5; n++) {
    const b = document.createElement('button');
    b.textContent = '★';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', `${n} sao`);
    b.onclick = () => {
      S.stars = n;
      [...box.children].forEach((c, i) => {
        c.classList.toggle('on', i < n);
        c.setAttribute('aria-checked', String(i === n - 1));
      });
    };
    box.appendChild(b);
  }
  show($('fbOverlay'));
  box.querySelector('button').focus();
}
$('fbClose').onclick = () => show($('fbOverlay'), false);

function sessionExpression(ws) {
  const d = { positive: 0, neutral: 0, negative: 0, confused: 0 };
  let tot = 0;
  for (const w of ws) {
    if (!w.expression) continue;
    const n = Math.max(1, Math.round(w.frames * (w.facePresentRatio ?? 1)));
    for (const k of Object.keys(d)) d[k] += (w.expression[k] ?? 0) * n;
    tot += n;
  }
  return tot ? Object.fromEntries(Object.entries(d).map(([k, v]) => [k, v / tot])) : null;
}

$('fbSend').onclick = async () => {
  const comment = $('comment').value.trim() || null;
  const ws = S.summary.windows;
  const body = {
    session_id: `demo-${Date.now()}`,
    stars: S.stars,
    comment,
    expression_windows: ws.map((w) => ({ valence_mean: w.valenceMean, frames: w.frames, face_present_ratio: w.facePresentRatio, expression: w.expression })),
  };
  $('fbSend').disabled = true;
  $('fbSend').textContent = 'Đang phân tích…';
  let res;
  const url = $('aiUrl').value.replace(/\/$/, '');
  const apiKey = $('aiApiKey')?.value?.trim() || '';
  const headers = { 'Content-Type': 'application/json', ...(apiKey ? { 'X-API-Key': apiKey } : {}) };
  try {
    const r = await fetch(`${url}/v1/satisfaction`, { method: 'POST', headers, body: JSON.stringify(body) });
    if (!r.ok) throw new Error(r.status === 422 ? 'cần ít nhất số sao hoặc nhận xét' : `HTTP ${r.status}`);
    const j = await r.json();
    res = { sindex: j.sindex, level: j.level, eface: j.eface, etext: j.etext, stars: j.stars, sentiment: j.sentiment, model: j.model, weights: j.weights_used, latency: j.latency_ms };
  } catch (e) {
    const eface = computeEface(ws);
    const local = computeSindex({ eface, etext: null, stars: S.stars });
    res = local && { ...local, eface, etext: null, stars: S.stars, sentiment: null, weights: local.weightsUsed, model: null, error: e.message };
  } finally {
    $('fbSend').disabled = false;
    $('fbSend').textContent = 'Gửi đánh giá';
  }
  if (!res) {
    $('fbSummary').innerHTML = '<span style="color:var(--low)">Chọn số sao hoặc viết nhận xét trước khi gửi.</span>';
    return;
  }
  renderResult(res, sessionExpression(ws));
};

function renderResult(res, expr) {
  const W = res.weights ?? {};
  const term = (k, label, val) => (W[k] != null ? `${fmt(W[k], 2)} × ${val}` : null);
  const terms = [
    term('face', 'E_face', fmt(res.eface, 2)),
    term('text', 'E_text', fmt(res.etext, 2)),
    term('stars', 'Sao/5', fmt(res.stars != null ? res.stars / 5 : null, 2)),
  ].filter(Boolean);
  const color = res.level === 'SATISFIED' ? 'var(--high)' : res.level === 'NEUTRAL' ? 'var(--mid)' : 'var(--low)';
  const bars = (obj, labels, col) =>
    `<div class="bars">${Object.entries(labels).map(([k, lab]) => `<div><span>${lab}</span><span class="track"><i style="width:${Math.round((obj?.[k] ?? 0) * 100)}%;background:${col(k)}"></i></span><span>${pct(obj?.[k] ?? 0)}</span></div>`).join('')}</div>`;
  const sentCol = (k) => (k === 'positive' ? 'var(--high)' : k === 'negative' ? 'var(--low)' : 'var(--ink-3)');
  const exprCol = (k) => (k === 'positive' ? 'var(--high)' : k === 'negative' ? 'var(--low)' : k === 'confused' ? 'var(--mid)' : 'var(--ink-3)');
  $('fbResult').innerHTML = `
    <div class="res-head"><h3>Chỉ số hài lòng của buổi học</h3><span class="res-level" style="color:${color}">${SATISFACTION_LABEL_VI[res.level] ?? res.level}</span></div>
    <div class="res-eq">
      <div><var>S</var><sub>index</sub> = 100 · (<var>w</var><sub>f</sub>·<var>E</var><sub>face</sub> + <var>w</var><sub>t</sub>·<var>E</var><sub>text</sub> + <var>w</var><sub>s</sub>·Sao/5)</div>
      <div>= 100 · (${terms.join(' + ')})</div>
      <div>= <b>${fmt(res.sindex, 1)}</b> / 100</div>
    </div>
    <div class="res-grid">
      <div><h4>Biểu cảm khuôn mặt</h4><div class="big">${res.eface == null ? 'không có' : fmt(res.eface, 2)}</div>
        ${expr ? bars(expr, { positive: 'Tích cực', neutral: 'Trung tính', negative: 'Tiêu cực', confused: 'Bối rối' }, exprCol) : '<p class="muted small">Không bật camera.</p>'}</div>
      <div><h4>Nhận xét (PhoBERT)</h4><div class="big">${res.etext == null ? 'không có' : fmt(res.etext, 2)}</div>
        ${res.sentiment ? bars(res.sentiment.probs, { negative: 'Tiêu cực', neutral: 'Trung tính', positive: 'Tích cực' }, sentCol) : `<p class="muted small">${res.error ? 'Không gọi được AI Service.' : 'Không có nhận xét.'}</p>`}</div>
      <div><h4>Đánh giá sao</h4><div class="big">${res.stars ?? '–'} / 5</div></div>
    </div>
    <p class="res-note">${res.error ? `Không kết nối được AI Service (${res.error}); chỉ số được tính tạm trên trình duyệt, không có E<sub>text</sub>. ` : `Mô hình: ${res.model}, thời gian xử lý ${fmt(res.latency, 0)} ms. `}Thiếu phương thức nào thì trọng số được chuẩn hoá lại trên các phương thức còn lại.</p>
    <div class="btn-row"><button class="btn ghost" id="fbBack">Sửa đánh giá</button><button class="btn" id="fbDone">Đóng</button></div>`;
  show($('fbForm'), false);
  show($('fbResult'));
  $('fbDone').onclick = () => show($('fbOverlay'), false);
  $('fbBack').onclick = () => {
    show($('fbResult'), false);
    show($('fbForm'));
  };
}

// ======================================================================
// Xuất dữ liệu
// ======================================================================
function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const stamp = () => new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const meta = () => ({
  participant: $('participant').value || 'P00',
  source: S.mode,
  poseMethod: S.cfg?.vision.headPoseMethod ?? '',
  configVersion: S.cfg?.version ?? '',
});
$('expCsv').onclick = () => download(`windows_${meta().participant}_${stamp()}.csv`, windowsToCSV(S.windows, meta()), 'text/csv');
$('expJson').onclick = () => download(`windows_${meta().participant}_${stamp()}.json`, JSON.stringify({ meta: meta(), config: S.cfg, windows: S.windows }, null, 2), 'application/json');
$('expPerf').onclick = () => download(`perf_${meta().participant}_${stamp()}.csv`, perfToCSV(S.engine?.getPerfLog() ?? []), 'text/csv');

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('fbOverlay').classList.contains('hidden')) show($('fbOverlay'), false);
});
