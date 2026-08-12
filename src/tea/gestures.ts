import { PATTERNS } from "./patterns";
import type { PatternId, WhiskProfile, WhiskSample } from "./types";

export function analyzeWhisk(
  samples: WhiskSample[],
  foam: number,
): WhiskProfile {
  if (samples.length < 4) {
    return {
      duration: 0,
      avgSpeed: 0,
      avgRadius: 0.35,
      circularity: 0,
      smoothness: 0,
      angularCoverage: 0,
      directionChanges: 0,
      twoCenter: 0,
      verticalBias: 0,
      deceleration: 0,
      foam,
    };
  }

  const first = samples[0]!;
  const last = samples[samples.length - 1]!;
  const duration = Math.max(0.001, last.t - first.t);

  let speedSum = 0;
  let speedN = 0;
  let radiusSum = 0;
  let absDx = 0;
  let absDy = 0;
  let turn = 0;
  let dirChanges = 0;
  let prevAng = 0;
  let angAcc = 0;
  const angles: number[] = [];
  const speeds: number[] = [];

  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1]!;
    const b = samples[i]!;
    const dt = Math.max(0.001, b.t - a.t);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    const spd = dist / dt;
    speeds.push(spd);
    speedSum += spd;
    speedN += 1;
    const r = Math.hypot(b.x, b.y);
    radiusSum += r;
    absDx += Math.abs(dx);
    absDy += Math.abs(dy);
    const ang = Math.atan2(b.y, b.x);
    angles.push(ang);
    if (i > 1) {
      let d = ang - prevAng;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      angAcc += d;
      if (Math.sign(d) !== 0 && Math.sign(d) !== Math.sign(turn) && Math.abs(d) > 0.12) {
        dirChanges += 1;
        turn = d;
      } else if (Math.sign(d) !== 0) {
        turn = d;
      }
    }
    prevAng = ang;
  }

  const avgSpeed = speedN ? speedSum / speedN : 0;
  const avgRadius = radiusSum / (samples.length - 1);

  let uniqueBins = 0;
  const bins = new Uint8Array(16);
  for (const ang of angles) {
    const bin = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16) % 16;
    if (!bins[bin]) {
      bins[bin] = 1;
      uniqueBins += 1;
    }
  }
  const circularity = uniqueBins / 16;

  let varSpd = 0;
  for (const s of speeds) varSpd += (s - avgSpeed) ** 2;
  const smoothness = Math.max(0, 1 - Math.sqrt(varSpd / Math.max(1, speeds.length)) / 3);

  const half = Math.floor(samples.length / 2);
  const c1 = centroid(samples, 0, half);
  const c2 = centroid(samples, half, samples.length);
  const twoCenter = Math.min(1, Math.hypot(c1.x - c2.x, c1.y - c2.y) / 0.55);

  const verticalBias = absDy / Math.max(0.0001, absDx + absDy);

  const early = avgOf(speeds.slice(0, Math.max(2, Math.floor(speeds.length * 0.4))));
  const late = avgOf(speeds.slice(Math.floor(speeds.length * 0.6)));
  const deceleration = Math.max(0, (early - late) / Math.max(0.2, early));

  return {
    duration,
    avgSpeed,
    avgRadius,
    circularity,
    smoothness,
    angularCoverage: Math.min(1, Math.abs(angAcc) / (Math.PI * 4)),
    directionChanges: dirChanges,
    twoCenter,
    verticalBias,
    deceleration,
    foam,
  };
}

function centroid(samples: WhiskSample[], from: number, to: number) {
  let x = 0;
  let y = 0;
  const n = Math.max(1, to - from);
  for (let i = from; i < to; i++) {
    x += samples[i]!.x;
    y += samples[i]!.y;
  }
  return { x: x / n, y: y / n };
}

function avgOf(xs: number[]) {
  if (!xs.length) return 0;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

export function classifyPattern(p: WhiskProfile): PatternId {
  const scores: Record<PatternId, number> = {
    moon: 0,
    mountain: 0,
    plum: 0,
    crane: 0,
    bamboo: 0,
    cloud: 0,
    lotus: 0,
    fish: 0,
    rain: 0,
    pavilion: 0,
    swallow: 0,
    snow: 0,
  };

  if (p.twoCenter > 0.28 && p.circularity > 0.35) {
    scores.swallow += 2.2 + p.twoCenter;
    scores.fish += 1.6 + p.twoCenter * 0.6;
  }
  if (p.verticalBias > 0.62 && p.circularity < 0.45) {
    scores.bamboo += 2.4 + p.verticalBias;
  }
  if (p.avgRadius > 0.48 && p.avgSpeed < 1.4 && p.circularity > 0.45) {
    scores.mountain += 2.3 + p.avgRadius;
  }
  if (p.avgRadius < 0.32 && p.avgSpeed > 1.2) {
    scores.plum += 2.1 + (1.2 - p.avgRadius);
  }
  if (p.avgSpeed < 0.95 && p.smoothness > 0.45 && p.avgRadius > 0.28 && p.avgRadius < 0.5) {
    scores.moon += 2.2 + p.smoothness;
  }
  if (p.duration > 6 && p.smoothness > 0.4 && p.circularity > 0.4) {
    scores.crane += 1.9 + Math.min(1, p.duration / 12);
  }
  if (p.smoothness < 0.38 && p.avgSpeed > 0.9) {
    scores.cloud += 2.0 + (1 - p.smoothness);
  }
  if (p.circularity > 0.5 && p.avgSpeed > 0.7 && p.avgSpeed < 1.6 && p.foam > 0.3) {
    scores.lotus += 1.8 + p.circularity;
  }
  if (p.deceleration > 0.35 && p.avgSpeed > 0.8) {
    scores.rain += 2.1 + p.deceleration;
  }
  if (p.smoothness > 0.55 && p.avgSpeed < 0.85 && p.duration > 5) {
    scores.pavilion += 2.0 + p.smoothness;
  }
  if (p.avgSpeed > 1.8 && p.foam > 0.45) {
    scores.snow += 2.4 + Math.min(1, p.avgSpeed / 3);
  }
  if (p.foam > 0.55 && p.circularity > 0.4) {
    scores.snow += 0.8;
    scores.lotus += 0.5;
  }

  // faint personalization so two similar sessions can differ
  const jitter = Math.sin(p.duration * 12.9898 + p.avgRadius * 78.233) * 0.25;
  scores.moon += jitter;
  scores.mountain -= jitter * 0.4;

  let best: PatternId = "snow";
  let bestScore = -Infinity;
  for (const id of Object.keys(PATTERNS) as PatternId[]) {
    if (scores[id] > bestScore) {
      bestScore = scores[id];
      best = id;
    }
  }
  if (bestScore < 1.1) {
    if (p.foam > 0.5) return "snow";
    if (p.avgRadius > 0.42) return "mountain";
    return "moon";
  }
  return best;
}
