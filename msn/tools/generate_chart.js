#!/usr/bin/env node
// =============================================================================
// GENERADOR DE CHARTS PARA GUITAR HERO MSN  (Node nativo, sin npm)
// -----------------------------------------------------------------------------
// Uso:   node msn/tools/generate_chart.js <id|all> [--dry]
//          --dry  -> solo analiza e imprime el informe, no escribe ficheros
// Requiere ffmpeg (variable FFMPEG_PATH, o C:\dev\tools\ffmpeg\bin\ffmpeg.exe, o "ffmpeg" en el PATH)
//
// Cómo funciona (resumen):
//   1. Decodifica el MP3 a PCM mono 22050 Hz.
//   2. STFT (FFT 1024, salto 10 ms) -> "spectral flux" por bandas (graves / medios / agudos).
//   3. Estima el tempo (autocorrelación con lag fraccionario) y sigue el pulso con
//      programación dinámica (Ellis 2007), de modo que el mapa de tiempos (beats) acompaña
//      las pequeñas variaciones de tempo de una banda real. Se suaviza y se corrige el sesgo.
//   4. Cada golpe candidato se afina en el dominio del tiempo (ataque a ~1 ms) y se CUANTIZA
//      a la rejilla musical (corcheas en Fácil/Medio, semicorcheas en Difícil). Lo que no cae
//      en la rejilla se descarta. Además se ponderan más los tiempos fuertes del compás.
//   5. Se reparten las notas por tramos de 8 s según la densidad objetivo de cada dificultad.
//   6. Carril por brillo del timbre (centroide espectral), acordes dobles en golpes con
//      graves + medios fuertes dentro de los tramos "heavy" y notas largas ajustadas a la rejilla.
// =============================================================================
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const MSN_DIR = path.resolve(__dirname, '..');
const SONGS = require('./chart_songs.js');

const FFMPEG = process.env.FFMPEG_PATH ||
  (fs.existsSync('C:\\dev\\tools\\ffmpeg\\bin\\ffmpeg.exe') ? 'C:\\dev\\tools\\ffmpeg\\bin\\ffmpeg.exe' : 'ffmpeg');

const SR = 22050;
const N = 1024;
const HOP = 220;
const FPS = SR / HOP;
const NB = N / 2;
const LOW_END = 11;     // ~ 258 Hz
const MID_END = 163;    // ~ 3.5 kHz
const HIGH_END = 372;   // ~ 8 kHz

const DIFFICULTIES = {
  easy:   { label: 'Fácil',   lanes: 3, maxD: 2, tol: 0.040, minGap: 0.62, density: 0.82, minRho: 1.50, susMin: 0.85, susMax: 1.60, susEvery: 1, chordGap: 0 },
  medium: { label: 'Medio',   lanes: 3, maxD: 2, tol: 0.038, minGap: 0.30, density: 1.75, minRho: 1.25, susMin: 0.55, susMax: 1.35, susEvery: 2, chordGap: 3.0 },
  hard:   { label: 'Difícil', lanes: 4, maxD: 4, tol: 0.032, minGap: 0.17, density: 2.60, minRho: 1.12, susMin: 0.50, susMax: 1.25, susEvery: 3, chordGap: 2.0 }
};

const INPUTS = {
  easy:   { hitPerfect: 0.085, hitGreat: 0.155, keys: ['a', 's', 'd'],      altKeys: ['j', 'k', 'l'],      keyLabels: ['A', 'S', 'D'] },
  medium: { hitPerfect: 0.070, hitGreat: 0.125, keys: ['a', 's', 'd'],      altKeys: ['j', 'k', 'l'],      keyLabels: ['A', 'S', 'D'] },
  hard:   { hitPerfect: 0.058, hitGreat: 0.105, keys: ['d', 'f', 'j', 'k'], altKeys: ['a', 's', 'k', 'l'], keyLabels: ['D', 'F', 'J', 'K'] }
};

// ----------------------------------------------------------------------------
// Utilidades
// ----------------------------------------------------------------------------
function decode(mp3Path) {
  const buf = execFileSync(FFMPEG, ['-v', 'error', '-i', mp3Path, '-ac', '1', '-ar', String(SR), '-f', 's16le', '-'],
    { maxBuffer: 1 << 29 });
  const out = new Float32Array(buf.length >> 1);
  for (let i = 0; i < out.length; i++) out[i] = buf.readInt16LE(i * 2) / 32768;
  return out;
}

function prefixSums(a) {
  const p = new Float64Array(a.length + 1);
  for (let i = 0; i < a.length; i++) p[i + 1] = p[i] + a[i];
  return p;
}
function winMean(p, i, w, n) {
  const a = Math.max(0, i - w);
  const b = Math.min(n, i + w + 1);
  return (p[b] - p[a]) / Math.max(1, b - a);
}
function at(a, x) {
  if (x < 0 || x >= a.length - 1) return 0;
  const i = Math.floor(x);
  const fr = x - i;
  return a[i] * (1 - fr) + a[i + 1] * fr;
}
function median(arr) {
  if (!arr.length) return 0;
  const s = arr.slice().sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}
function percentile(arr, q) {
  if (!arr.length) return 0;
  const s = arr.slice().sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))];
}

// ----------------------------------------------------------------------------
// FFT radix-2
// ----------------------------------------------------------------------------
const REV = new Uint16Array(N);
for (let i = 0; i < N; i++) {
  let r = 0;
  for (let b = 0; b < 10; b++) if (i & (1 << b)) r |= 1 << (9 - b);
  REV[i] = r;
}
const COS_T = new Float64Array(N / 2);
const SIN_T = new Float64Array(N / 2);
for (let k = 0; k < N / 2; k++) {
  COS_T[k] = Math.cos(2 * Math.PI * k / N);
  SIN_T[k] = Math.sin(2 * Math.PI * k / N);
}
const HANN = new Float64Array(N);
for (let i = 0; i < N; i++) HANN[i] = 0.5 * (1 - Math.cos(2 * Math.PI * i / N));

function fft(re, im) {
  for (let i = 0; i < N; i++) {
    const j = REV[i];
    if (j > i) {
      let t = re[i]; re[i] = re[j]; re[j] = t;
      t = im[i]; im[i] = im[j]; im[j] = t;
    }
  }
  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1;
    const step = N / size;
    for (let start = 0; start < N; start += size) {
      for (let k = 0; k < half; k++) {
        const wr = COS_T[k * step];
        const wi = -SIN_T[k * step];
        const a = start + k;
        const b = a + half;
        const tr = re[b] * wr - im[b] * wi;
        const ti = re[b] * wi + im[b] * wr;
        re[b] = re[a] - tr; im[b] = im[a] - ti;
        re[a] += tr; im[a] += ti;
      }
    }
  }
}

// ----------------------------------------------------------------------------
// Análisis espectral: flux por bandas, energía de medios y centroide
// ----------------------------------------------------------------------------
function analyze(x) {
  const nF = Math.floor((x.length - N) / HOP);
  const fluxLow = new Float32Array(nF);
  const fluxMid = new Float32Array(nF);
  const fluxHigh = new Float32Array(nF);
  const midE = new Float32Array(nF);
  const centroid = new Float32Array(nF);
  const prev = new Float64Array(NB + 1);
  const re = new Float64Array(N);
  const im = new Float64Array(N);

  for (let f = 0; f < nF; f++) {
    const base = f * HOP;
    for (let i = 0; i < N; i++) { re[i] = x[base + i] * HANN[i]; im[i] = 0; }
    fft(re, im);
    let sl = 0, sm = 0, sh = 0, em = 0, num = 0, den = 0;
    for (let k = 1; k <= HIGH_END; k++) {
      const m = Math.sqrt(re[k] * re[k] + im[k] * im[k]) / (N / 4);
      const lg = Math.log1p(300 * m);
      const d = lg - prev[k];
      prev[k] = lg;
      if (f > 0 && d > 0) {
        if (k <= LOW_END) sl += d; else if (k <= MID_END) sm += d; else sh += d;
      }
      if (k > LOW_END && k <= MID_END) em += m * m;
      if (k >= 2 && k <= MID_END) { num += k * m; den += m; }
    }
    fluxLow[f] = sl / LOW_END;
    fluxMid[f] = sm / (MID_END - LOW_END);
    fluxHigh[f] = sh / (HIGH_END - MID_END);
    midE[f] = Math.sqrt(em);
    centroid[f] = den > 1e-6 ? Math.log2(num / den) : 0;
  }

  const meanOf = a => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return s / a.length + 1e-9; };
  const mL = meanOf(fluxLow), mM = meanOf(fluxMid), mH = meanOf(fluxHigh);
  const osf = new Float32Array(nF);
  for (let f = 0; f < nF; f++) {
    fluxLow[f] /= mL; fluxMid[f] /= mM; fluxHigh[f] /= mH;
    osf[f] = fluxLow[f] + fluxMid[f] + 0.5 * fluxHigh[f];
  }
  return { nF, fluxLow, fluxMid, fluxHigh, midE, centroid, osf };
}

// tiempo nominal (s) del ataque asociado a un pico de flux en el frame f
function tNominal(f) { return (f * HOP + 0.8 * N) / SR; }

// ----------------------------------------------------------------------------
// Tempo (autocorrelación con lag fraccionario) y seguimiento de pulso (DP)
// ----------------------------------------------------------------------------
function estimateTempo(osf, hint) {
  const n = osf.length;
  const ps = prefixSums(osf);
  const d = new Float32Array(n);
  for (let i = 0; i < n; i++) d[i] = Math.max(0, osf[i] - winMean(ps, i, 40, n));
  const lo = hint ? hint * 0.94 : 60;
  const hi = hint ? hint * 1.06 : 190;
  const res = [];
  for (let bpm = lo; bpm <= hi; bpm += 0.05) {
    const L = 60 / bpm * FPS;
    let s = 0;
    for (let i = 0; i < n - 1; i++) {
      const v = d[i];
      if (v === 0) continue;
      s += v * (at(d, i + L) + 0.5 * at(d, i + 2 * L));
    }
    const prior = hint ? 1 : Math.exp(-0.5 * Math.pow(Math.log2(bpm / 115) / 0.9, 2));
    res.push({ bpm, raw: s, score: s * prior });
  }
  const peaks = [];
  for (let i = 10; i < res.length - 10; i++) {
    let isMax = true;
    for (let k = -10; k <= 10; k++) if (res[i + k].score > res[i].score) { isMax = false; break; }
    if (isMax) peaks.push(res[i]);
  }
  peaks.sort((a, b) => b.score - a.score);
  return { best: (peaks[0] || res[0]).bpm, peaks: peaks.slice(0, 5) };
}

function trackBeats(osf, bpm, tight) {
  const n = osf.length;
  const P = 60 / bpm * FPS;
  let mean = 0;
  for (let i = 0; i < n; i++) mean += osf[i];
  mean /= n;
  let sd = 0;
  for (let i = 0; i < n; i++) sd += (osf[i] - mean) * (osf[i] - mean);
  sd = Math.sqrt(sd / n) + 1e-9;
  const o = new Float64Array(n);
  for (let i = 0; i < n; i++) o[i] = osf[i] / sd;

  const score = new Float64Array(n);
  const back = new Int32Array(n).fill(-1);
  for (let t = 0; t < n; t++) {
    let best = -Infinity, bi = -1;
    const a = Math.max(0, Math.ceil(t - 2 * P));
    const b = Math.floor(t - P / 2);
    for (let p = a; p <= b; p++) {
      const r = Math.log((t - p) / P);
      const v = score[p] - tight * r * r;
      if (v > best) { best = v; bi = p; }
    }
    if (bi >= 0 && best > 0) { score[t] = o[t] + best; back[t] = bi; } else { score[t] = o[t]; }
  }
  let end = n - 1, bestEnd = -Infinity;
  for (let t = Math.max(0, n - 1 - Math.ceil(2 * P)); t < n; t++) {
    if (score[t] > bestEnd) { bestEnd = score[t]; end = t; }
  }
  const frames = [];
  for (let t = end; t >= 0; t = back[t]) {
    frames.push(t);
    if (back[t] < 0) break;
  }
  frames.reverse();
  return frames;
}

// regresión lineal local sobre ±w pulsos: elimina el jitter pero sigue la deriva de tempo
function smoothBeats(b, w) {
  const out = new Array(b.length);
  for (let k = 0; k < b.length; k++) {
    const lo = Math.max(0, k - w);
    const hi = Math.min(b.length - 1, k + w);
    let sx = 0, sy = 0, sxx = 0, sxy = 0, c = 0;
    for (let j = lo; j <= hi; j++) { sx += j; sy += b[j]; sxx += j * j; sxy += j * b[j]; c++; }
    const den = c * sxx - sx * sx;
    const slope = den !== 0 ? (c * sxy - sx * sy) / den : 0;
    const icpt = (sy - slope * sx) / c;
    out[k] = icpt + slope * k;
  }
  return out;
}

class BeatGrid {
  constructor(beats) { this.b = beats; }
  pos(t) {
    const b = this.b, n = b.length;
    if (t <= b[0]) return (t - b[0]) / (b[1] - b[0]);
    if (t >= b[n - 1]) return (n - 1) + (t - b[n - 1]) / (b[n - 1] - b[n - 2]);
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (b[m] <= t) lo = m; else hi = m; }
    return lo + (t - b[lo]) / (b[lo + 1] - b[lo]);
  }
  time(u) {
    const b = this.b, n = b.length;
    if (u <= 0) return b[0] + u * (b[1] - b[0]);
    if (u >= n - 1) return b[n - 1] + (u - (n - 1)) * (b[n - 1] - b[n - 2]);
    const k = Math.floor(u);
    return b[k] + (u - k) * (b[k + 1] - b[k]);
  }
  nearest(t, d) {
    const u = Math.round(this.pos(t) * d) / d;
    const g = this.time(u);
    return { u, grid: g, err: t - g };
  }
}

// ----------------------------------------------------------------------------
// Afinado del ataque en el dominio del tiempo (precisión ~1 ms)
// ----------------------------------------------------------------------------
function refineOnset(x, s0, s1) {
  const W = 64, S = 16;
  s0 = Math.max(S * 4, s0);
  s1 = Math.min(x.length - W - S * 4, s1);
  if (s1 <= s0) return s0 / SR;
  const count = Math.floor((s1 - s0) / S) + 8;
  const E = new Float64Array(count);
  for (let m = 0; m < count; m++) {
    const base = s0 - 4 * S + m * S;
    let e = 0;
    for (let j = 0; j < W; j++) { const v = x[base + j] || 0; e += v * v; }
    E[m] = Math.log(1e-7 + e);
  }
  let bestM = 4, bestR = -Infinity;
  for (let m = 4; m < count - 4; m++) {
    const r = E[m + 3] - E[m - 3];
    if (r > bestR) { bestR = r; bestM = m; }
  }
  const centerSample = s0 - 4 * S + bestM * S + W / 2;
  return centerSample / SR - 0.0015;
}

// ----------------------------------------------------------------------------
// Candidatos de golpe
// ----------------------------------------------------------------------------
function pickCandidates(an, x) {
  const { nF, fluxLow, fluxMid, fluxHigh, centroid, osf } = an;
  const ps = prefixSums(osf);
  let totalSq = 0;
  for (let i = 0; i < x.length; i++) totalSq += x[i] * x[i];
  const songRms = Math.sqrt(totalSq / Math.max(1, x.length));
  const minLocalRms = songRms * 0.16;

  const out = [];
  for (let f = 3; f < nF - 5; f++) {
    const v = osf[f];
    if (v <= 0) continue;
    let isMax = true;
    for (let k = 1; k <= 3; k++) if (osf[f - k] > v || osf[f + k] >= v) { isMax = false; break; }
    if (!isMax) continue;
    const rho = v / (winMean(ps, f, 50, nF) + 1e-9);
    if (rho < 1.12) continue;
    const t = refineOnset(x, f * HOP + (N >> 1), f * HOP + N + HOP);

    // Descartar golpes fantasma en tramos casi en silencio (< 16% del RMS global)
    const sA = Math.max(0, Math.floor((t - 0.015) * SR));
    const sB = Math.min(x.length, Math.ceil((t + 0.045) * SR));
    let locSq = 0;
    for (let j = sA; j < sB; j++) locSq += x[j] * x[j];
    const locRms = Math.sqrt(locSq / Math.max(1, sB - sA));
    if (locRms < minLocalRms) continue;

    const hi = Math.min(nF - 1, f + 1);
    out.push({
      f, rho, tNom: tNominal(f), t,
      low: Math.max(fluxLow[f - 1], fluxLow[f], fluxLow[hi]),
      mid: Math.max(fluxMid[f - 1], fluxMid[f], fluxMid[hi]),
      high: Math.max(fluxHigh[f - 1], fluxHigh[f], fluxHigh[hi]),
      cen: (centroid[f] + centroid[Math.min(nF - 1, f + 1)] + centroid[Math.min(nF - 1, f + 2)]) / 3
    });
  }
  return out;
}

// ----------------------------------------------------------------------------
// Selección y construcción de notas por dificultad
// ----------------------------------------------------------------------------
function metricalWeight(u) {
  const frac = u - Math.floor(u);
  if (Math.abs(frac) < 1e-6) return (Math.floor(u) % 2 === 0) ? 1.2 : 1.0;
  if (Math.abs(frac - 0.5) < 1e-6) return 0.8;
  return 0.55;
}

function buildDifficulty(key, song, cands, grid, an) {
  const cfg = DIFFICULTIES[key];
  const lanes = cfg.lanes;

  // 1) cuantizar a la rejilla y puntuar
  const pool = [];
  for (const c of cands) {
    if (c.t < song.startSec || c.t > song.endSec) continue;
    if (c.rho < cfg.minRho) continue;
    const q = grid.nearest(c.t, cfg.maxD);
    if (Math.abs(q.err) > cfg.tol) continue;
    const w = metricalWeight(q.u);
    const score = c.rho * w * (1 - 0.35 * Math.abs(q.err) / cfg.tol);
    pool.push({ c, u: q.u, grid: q.grid, w, score });
  }

  // 2) reparto por tramos de 4 s según la densidad objetivo (evita huecos largos en mitad de sección)
  const WINDOW = 4;
  const selected = [];
  for (let w0 = song.startSec; w0 < song.endSec; w0 += WINDOW) {
    const w1 = Math.min(song.endSec, w0 + WINDOW);
    const quota = Math.max(1, Math.round(cfg.density * (w1 - w0)));
    const inWin = pool.filter(p => p.grid >= w0 && p.grid < w1).sort((a, b) => b.score - a.score);
    let taken = 0;
    for (const p of inWin) {
      if (taken >= quota) break;
      if (selected.some(s => Math.abs(s.grid - p.grid) < cfg.minGap)) continue;
      selected.push(p);
      taken++;
    }
  }
  selected.sort((a, b) => a.grid - b.grid);

  // 3) acordes dobles: graves + medios fuertes en tiempos fuertes de los tramos heavy,
  //    con al menos 0.28 s de aire antes y después para comodidad con dos pulgares
  const lowCut = percentile(cands.map(c => c.low), 0.84);
  const midCut = percentile(cands.map(c => c.mid), 0.84);
  const isHeavy = t => song.heavy.some(([a, b]) => t >= a && t <= b);
  let lastChord = -99;
  if (cfg.chordGap > 0) {
    for (let i = 0; i < selected.length; i++) {
      const s = selected[i];
      if (!isHeavy(s.grid) || s.w < 1.0) continue;
      if (s.c.low < lowCut || s.c.mid < midCut) continue;
      if (s.grid - lastChord < cfg.chordGap) continue;
      const prevGap = i > 0 ? s.grid - selected[i - 1].grid : 99;
      const nextGap = i + 1 < selected.length ? selected[i + 1].grid - s.grid : 99;
      if (prevGap < 0.28 || nextGap < 0.28) continue;
      s.chord = true;
      lastChord = s.grid;
    }
  }

  // 4) carriles por brillo local del timbre (ventana ±6 s) + tope de máx. 3 seguidas en el mismo carril
  const globalCens = selected.map(s => s.c.cen).slice().sort((a, b) => a - b);
  let prevLane = -1;
  let prevT = -9;
  let sameStreak = 0;
  for (let i = 0; i < selected.length; i++) {
    const s = selected[i];
    const localCens = [];
    for (let j = 0; j < selected.length; j++) {
      if (Math.abs(selected[j].grid - s.grid) <= 6.0) localCens.push(selected[j].c.cen);
    }
    const ref = localCens.length >= 6 ? localCens.sort((a, b) => a - b) : globalCens;
    let below = 0;
    for (let k = 0; k < ref.length; k++) if (ref[k] < s.c.cen) below++;
    const rank = ref.length ? below / ref.length : 0.5;
    let lane = Math.min(lanes - 1, Math.floor(rank * lanes));

    if (s.chord) {
      s.lane = lane;
      prevLane = -1;
      sameStreak = 0;
      prevT = s.grid;
      continue;
    }

    if (prevLane >= 0 && Math.abs(lane - prevLane) > 2 && s.grid - prevT < 0.35) {
      lane = prevLane + (lane > prevLane ? 2 : -2);
    }
    if (lane === prevLane) {
      if (sameStreak >= 3) {
        if (lane === 0) lane = 1;
        else if (lane === lanes - 1) lane = lanes - 2;
        else lane = rank >= 0.5 ? lane + 1 : lane - 1;
        sameStreak = 1;
      } else {
        sameStreak++;
      }
    } else {
      sameStreak = 1;
    }
    s.lane = lane;
    prevLane = lane;
    prevT = s.grid;
  }

  // 5) notas largas pegadas a la rejilla
  const ps = prefixSums(an.midE);
  const activeMed = median(Array.from(an.midE).slice(Math.floor(song.startSec * FPS), Math.floor(song.endSec * FPS)));
  let eligible = 0;
  // un nuevo ataque de voz/guitarra (banda media fuerte) corta la nota larga; un golpe de batería no
  const midHitCut = percentile(cands.map(c => c.mid), 0.70);
  for (let i = 0; i < selected.length; i++) {
    const s = selected[i];
    if (s.chord) continue;
    const nextT = i + 1 < selected.length ? selected[i + 1].grid : song.endSec + 1;
    const gap = nextT - s.grid;
    if (gap < cfg.susMin + 0.30) continue;
    const f0 = Math.floor(s.grid * FPS);
    const startE = winMean(ps, f0 + 12, 3, an.nF);
    if (startE < 0.5 * activeMed) continue;
    let dur = 0;
    for (let d = 0.10; d <= Math.min(cfg.susMax, gap - 0.18); d += 0.10) {
      const e = winMean(ps, Math.floor((s.grid + d) * FPS), 2, an.nF);
      const hasHit = cands.some(c => c.rho >= 1.8 && c.mid >= midHitCut && c.t > s.grid + 0.14 && c.t < s.grid + d - 0.02);
      if (e >= 0.50 * startE && !hasHit) dur = d; else break;
    }
    if (dur < cfg.susMin) continue;
    const endU = Math.floor(grid.pos(s.grid + dur) * 2) / 2;
    const snapped = grid.time(endU) - s.grid;
    if (snapped < cfg.susMin) continue;
    eligible++;
    if ((eligible - 1) % cfg.susEvery !== 0) continue;
    s.dur = +snapped.toFixed(2);
  }

  // 6) construir las notas finales (mezcla 50 % ataque real / 50 % rejilla)
  const notes = [];
  for (const s of selected) {
    const t = +(0.5 * s.c.t + 0.5 * s.grid).toFixed(3);
    const n = { t, lane: s.lane };
    if (s.dur) n.dur = s.dur;
    notes.push(n);
    if (s.chord) {
      const total = s.c.low + s.c.mid + s.c.high + 1e-9;
      const highShare = s.c.high / total;
      let other = s.lane > 0 ? s.lane : (highShare > 0.3 ? lanes - 1 : 1 + Math.floor((lanes - 2) / 2));
      let first = 0;
      if (other === first) other = Math.min(lanes - 1, first + 1);
      // la nota principal pasa al carril de graves y se añade la segunda
      n.lane = first;
      delete n.dur;
      notes.push({ t, lane: other });
    }
  }
  notes.sort((a, b) => a.t - b.t || a.lane - b.lane);
  return notes;
}

// ----------------------------------------------------------------------------
// Informe de ajuste a la rejilla
// ----------------------------------------------------------------------------
function fitReport(notes, grid, d, tol) {
  if (!notes.length) return 0;
  let ok = 0;
  for (const n of notes) if (Math.abs(grid.nearest(n.t, d).err) <= tol) ok++;
  return ok / notes.length;
}

// Mide cuánto mejor que el azar encajan los golpes fuertes en la rejilla de un tempo candidato.
// Un tempo erróneo (octava o ritmo ternario) da ~x1.0; el correcto da claramente > x1.5.
function tempoLift(bpm, an, cands, song) {
  const frames = trackBeats(an.osf, bpm, 300);
  let beats = smoothBeats(frames.map(tNominal), 4);
  const strong = cands.filter(c => c.t >= song.startSec && c.t <= song.endSec)
    .sort((a, b) => b.rho - a.rho).slice(0, 400);
  let grid = new BeatGrid(beats);
  const errs = strong.map(c => grid.nearest(c.t, 2)).filter(q => Math.abs(q.err) < 0.06).map(q => q.err);
  beats = beats.map(b => b + median(errs));
  grid = new BeatGrid(beats);
  const period = (beats[beats.length - 1] - beats[0]) / (beats.length - 1);
  const lift = d => {
    let ok = 0;
    for (const c of strong) if (Math.abs(grid.nearest(c.t, d).err) <= 0.025) ok++;
    const fit = ok / strong.length;
    const chance = Math.min(1, 2 * 0.025 / (period / d));
    return fit / chance;
  };
  return { lift2: lift(2), lift4: lift(4) };
}

function loadOldChart(id) {
  const f = path.join(MSN_DIR, 'games', 'charts', id + '.js');
  if (!fs.existsSync(f)) return null;
  try {
    const ctx = { window: {} };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(f, 'utf8'), ctx);
    return ctx.window.GH_CHARTS && ctx.window.GH_CHARTS[id];
  } catch (e) { return null; }
}

// ----------------------------------------------------------------------------
// Generación de un chart completo
// ----------------------------------------------------------------------------
function processSong(song, dry) {
  const mp3 = path.join(MSN_DIR, 'resources', song.mp3);
  console.log(`\n=== ${song.artist} - ${song.title} ===`);
  const x = decode(mp3);
  const duration = +(x.length / SR).toFixed(2);
  const an = analyze(x);

  const tempo = estimateTempo(an.osf, song.bpmHint);
  console.log(`  Duración ${duration}s | candidatos de tempo: ` +
    tempo.peaks.map(p => p.bpm.toFixed(1)).join(', ') + ` -> elegido ${tempo.best.toFixed(2)} BPM`);

  const cands = pickCandidates(an, x);
  if (process.argv.includes('--tempo')) {
    for (const p of tempo.peaks.slice(0, 4)) {
      const l = tempoLift(p.bpm, an, cands, song);
      console.log(`    tempo ${p.bpm.toFixed(1)} BPM -> ajuste/azar: corcheas x${l.lift2.toFixed(2)} | semicorcheas x${l.lift4.toFixed(2)}`);
    }
  }

  const beatFrames = trackBeats(an.osf, tempo.best, 300);
  let beats = smoothBeats(beatFrames.map(tNominal), 4);

  // sesgo entre el tiempo nominal del flux y el ataque real afinado
  const strong = cands.slice().sort((a, b) => b.rho - a.rho).slice(0, Math.floor(cands.length * 0.3));
  let grid = new BeatGrid(beats);
  const errs = strong.map(c => grid.nearest(c.t, 2)).filter(q => Math.abs(q.err) < 0.06).map(q => q.err);
  const bias = median(errs);
  beats = beats.map(b => b + bias);
  grid = new BeatGrid(beats);
  const periods = [];
  for (let i = 1; i < beats.length; i++) periods.push(beats[i] - beats[i - 1]);
  const avgPeriod = periods.reduce((a, b) => a + b, 0) / periods.length;
  const bpmReal = 60 / avgPeriod;
  console.log(`  Pulso: ${beats.length} beats | BPM medio ${bpmReal.toFixed(2)} | sesgo corregido ${(bias * 1000).toFixed(1)} ms | candidatos de golpe ${cands.length}`);

  const old = loadOldChart(song.id);
  const result = {};
  for (const key of Object.keys(DIFFICULTIES)) {
    const cfg = DIFFICULTIES[key];
    const notes = buildDifficulty(key, song, cands, grid, an);
    result[key] = notes;
    const chords = (() => { const m = new Map(); notes.forEach(n => m.set(n.t, (m.get(n.t) || 0) + 1)); return [...m.values()].filter(v => v >= 2).length; })();
    const longs = notes.filter(n => n.dur).length;
    const newFit = fitReport(notes, grid, cfg.maxD, cfg.tol);
    let oldTxt = '';
    if (old && old.difficulties[key]) {
      oldTxt = ` | ajuste a rejilla ANTES ${(fitReport(old.difficulties[key].notes, grid, cfg.maxD, cfg.tol) * 100).toFixed(0)}%`;
    }
    console.log(`  ${cfg.label.padEnd(7)} ${String(notes.length).padStart(4)} notas (${longs} largas, ${chords} acordes) | ajuste a rejilla AHORA ${(newFit * 100).toFixed(0)}%${oldTxt}`);
  }

  if (dry) return;
  writeChart(song, duration, bpmReal, beats, result);
}

function formatNotes(notes) {
  return notes.map(n => n.dur
    ? `      { t: ${n.t.toFixed(3)}, lane: ${n.lane}, dur: ${n.dur.toFixed(2)} }`
    : `      { t: ${n.t.toFixed(3)}, lane: ${n.lane} }`).join(',\n');
}

function formatBeats(beats) {
  const rows = [];
  for (let i = 0; i < beats.length; i += 12) {
    rows.push('      ' + beats.slice(i, i + 12).map(b => b.toFixed(3)).join(', '));
  }
  return rows.join(',\n');
}

function writeChart(song, duration, bpmReal, beats, result) {
  const periodFirst = beats[1] - beats[0];
  const phase = ((beats[0] % periodFirst) + periodFirst) % periodFirst;
  const diffBlock = key => {
    const cfg = DIFFICULTIES[key];
    const inp = INPUTS[key];
    return `      ${key}: {
        label: '${cfg.label}',
        lanes: ${cfg.lanes},
        scrollTime: ${song.scroll[key]},
        hitPerfect: ${inp.hitPerfect},
        hitGreat: ${inp.hitGreat},
        keys: ${JSON.stringify(inp.keys).replace(/"/g, "'")},
        altKeys: ${JSON.stringify(inp.altKeys).replace(/"/g, "'")},
        keyLabels: ${JSON.stringify(inp.keyLabels).replace(/"/g, "'")},
        notes: [
${formatNotes(result[key])}
        ]
      }`;
  };
  const content = `// =============================================================================
// GUITAR HERO MSN - CHART DE CANCIÓN: ${song.artist.toUpperCase()} - ${song.title.toUpperCase()}
// -----------------------------------------------------------------------------
// GENERADO AUTOMÁTICAMENTE con msn/tools/generate_chart.js (no editar a mano; para
// regenerar:  node msn/tools/generate_chart.js ${song.id}).
//   - Audio: ./resources/${song.mp3} (duración ${duration} s, ~${bpmReal.toFixed(1)} BPM)
//   - "beats": mapa de pulsos reales (segundos). Todas las notas están cuantizadas a la
//     rejilla de ese mapa: corcheas en Fácil/Medio y semicorcheas en Difícil (±40/38/32 ms).
//   - Fácil: 3 carriles | Medio: 3 carriles (+ acordes) | Difícil: 4 carriles (+ acordes)
// =============================================================================
(function () {
  window.GH_CHARTS = window.GH_CHARTS || {};

  window.GH_CHARTS['${song.id}'] = {
    id: '${song.id}',
    title: '${song.title}',
    artist: '${song.artist}',
    audio: './resources/${song.mp3}',
    duration: ${duration},
    bpm: ${bpmReal.toFixed(1)},
    phaseSec: ${phase.toFixed(3)},
    offsetMs: 0,
    beats: [
${formatBeats(beats)}
    ],
    difficulties: {
${diffBlock('easy')},
${diffBlock('medium')},
${diffBlock('hard')}
    }
  };
})();
`;
  const out = path.join(MSN_DIR, 'games', 'charts', song.id + '.js');
  fs.writeFileSync(out, content, 'utf8');
  console.log(`  -> escrito ${path.relative(path.resolve(MSN_DIR, '..'), out)}`);
}

// ----------------------------------------------------------------------------
// Main
// ----------------------------------------------------------------------------
if (require.main === module) {
  const args = process.argv.slice(2);
  const dry = args.includes('--dry');
  const target = args.find(a => !a.startsWith('--')) || 'all';
  const list = target === 'all' ? SONGS : SONGS.filter(s => s.id === target);
  if (!list.length) {
    console.error(`Canción "${target}" no encontrada en msn/tools/chart_songs.js`);
    process.exit(1);
  }
  for (const song of list) processSong(song, dry);
}
