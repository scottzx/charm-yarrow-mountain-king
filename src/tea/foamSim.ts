import { drawPatternMask } from "./patterns";
import type { PatternId } from "./types";

const SIM = 192;
const N = SIM * SIM;

type Bubble = { x: number; y: number; r: number; life: number; max: number };
type Steam = { x: number; y: number; vx: number; life: number; max: number };

export class FoamSim {
  readonly size = SIM;
  foam = new Float32Array(N);
  tmp = new Float32Array(N);
  vx = new Float32Array(N);
  vy = new Float32Array(N);
  pattern: Float32Array | null = null;
  patternId: PatternId | null = null;

  bubbles: Bubble[] = [];
  steam: Steam[] = [];
  swirl = 0;
  foamPeak = 0;
  fill = 0;
  reveal = 0;
  pourT = 0;
  reduced = false;

  private teaCanvas: HTMLCanvasElement;
  private teaCtx: CanvasRenderingContext2D;
  private pixels: ImageData;

  constructor() {
    this.teaCanvas = document.createElement("canvas");
    this.teaCanvas.width = SIM;
    this.teaCanvas.height = SIM;
    const ctx = this.teaCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("canvas");
    this.teaCtx = ctx;
    this.pixels = ctx.createImageData(SIM, SIM);
  }

  reset() {
    this.foam.fill(0);
    this.tmp.fill(0);
    this.vx.fill(0);
    this.vy.fill(0);
    this.bubbles = [];
    this.steam = [];
    this.swirl = 0;
    this.foamPeak = 0;
    this.fill = 0;
    this.reveal = 0;
    this.pourT = 0;
    this.pattern = null;
    this.patternId = null;
  }

  setPattern(id: PatternId) {
    if (this.patternId === id && this.pattern) return;
    this.patternId = id;
    this.pattern = drawPatternMask(id, SIM);
  }

  get foamAmount() {
    let s = 0;
    let n = 0;
    const c = SIM / 2;
    const r2 = (SIM * 0.46) ** 2;
    for (let y = 0; y < SIM; y++) {
      for (let x = 0; x < SIM; x++) {
        const dx = x + 0.5 - c;
        const dy = y + 0.5 - c;
        if (dx * dx + dy * dy > r2) continue;
        s += this.foam[y * SIM + x] ?? 0;
        n += 1;
      }
    }
    return n ? s / n : 0;
  }

  private seedFoam(amount: number) {
    const c = SIM / 2;
    const rMax = SIM * 0.46;
    for (let y = 0; y < SIM; y++) {
      for (let x = 0; x < SIM; x++) {
        const dx = x + 0.5 - c;
        const dy = y + 0.5 - c;
        const r = Math.hypot(dx, dy);
        if (r > rMax) continue;
        const ring = Math.exp(-((r / rMax - 0.35) ** 2) * 8);
        const i = y * SIM + x;
        this.foam[i] = Math.min(0.55, (this.foam[i] ?? 0) + amount * (0.35 + ring));
      }
    }
  }

  whisk(x: number, y: number, px: number, py: number, dt: number) {
    const speed = Math.hypot(x - px, y - py) / Math.max(dt, 0.008);
    const ang0 = Math.atan2(py, px);
    const ang1 = Math.atan2(y, x);
    let dAng = ang1 - ang0;
    if (dAng > Math.PI) dAng -= Math.PI * 2;
    if (dAng < -Math.PI) dAng += Math.PI * 2;
    this.swirl += dAng * 0.28;
    this.swirl = clamp(this.swirl, -1.8, 1.8);

    const steps = Math.max(1, Math.ceil(speed * 8));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      this.stamp(px + (x - px) * t, py + (y - py) * t, speed);
    }

    if (speed > 0.6 && this.bubbles.length < 80) {
      this.bubbles.push({
        x: x + (Math.random() - 0.5) * 0.08,
        y: y + (Math.random() - 0.5) * 0.08,
        r: 0.01 + Math.random() * 0.018,
        life: 0,
        max: 0.4 + Math.random() * 0.5,
      });
    }
  }

  private stamp(nx: number, ny: number, speed: number) {
    const c = SIM / 2;
    const cx = c + nx * c * 0.92;
    const cy = c + ny * c * 0.92;
    const rad = 9 + Math.min(12, speed * 3.6);
    const add = 0.09 + Math.min(0.16, speed * 0.07);
    const r0 = Math.max(0, Math.floor(cx - rad - 1));
    const r1 = Math.min(SIM - 1, Math.ceil(cx + rad + 1));
    const c0 = Math.max(0, Math.floor(cy - rad - 1));
    const c1 = Math.min(SIM - 1, Math.ceil(cy + rad + 1));
    const tx = -ny;
    const ty = nx;
    for (let y = c0; y <= c1; y++) {
      for (let x = r0; x <= r1; x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > rad * rad) continue;
        const w = Math.exp(-d2 / (rad * rad * 0.45));
        const i = y * SIM + x;
        this.foam[i] = Math.min(1, (this.foam[i] ?? 0) + add * w);
        this.vx[i] = (this.vx[i] ?? 0) + tx * 18 * w + this.swirl * -(y + 0.5 - c) * 0.04 * w;
        this.vy[i] = (this.vy[i] ?? 0) + ty * 18 * w + this.swirl * (x + 0.5 - c) * 0.04 * w;
      }
    }
  }

  step(dt: number, whisking: boolean, pouring: boolean) {
    const cap = Math.min(dt, 0.05);
    if (pouring) {
      this.pourT += cap;
      this.fill = Math.min(1, this.pourT / 1.8);
      if (this.pourT > 0.6 && this.pourT < 1.9) {
        this.seedFoam(0.012);
      }
      if (this.steam.length < 18 && Math.random() < 0.4) {
        this.steam.push({
          x: (Math.random() - 0.5) * 0.45,
          y: 0.15 + Math.random() * 0.2,
          vx: (Math.random() - 0.5) * 0.08,
          life: 0,
          max: 1.2 + Math.random() * 0.8,
        });
      }
    } else {
      this.fill = 1;
    }

    if (!whisking) {
      this.swirl *= Math.exp(-1.8 * cap);
    }

    this.advect(cap);
    this.diffuse(whisking ? 0.12 : 0.22);
    this.damp(cap, whisking);

    if (this.reveal > 0 && this.pattern) {
      this.blendPattern(this.reveal);
    }

    this.foamPeak = Math.max(this.foamPeak, this.foamAmount);

    for (const b of this.bubbles) b.life += cap;
    this.bubbles = this.bubbles.filter((b) => b.life < b.max);
    for (const s of this.steam) {
      s.life += cap;
      s.y -= cap * 0.22;
      s.x += s.vx * cap;
    }
    this.steam = this.steam.filter((s) => s.life < s.max);
  }

  private advect(dt: number) {
    const c = SIM / 2;
    const rMax = SIM * 0.48;
    for (let y = 0; y < SIM; y++) {
      for (let x = 0; x < SIM; x++) {
        const i = y * SIM + x;
        const dx = x + 0.5 - c;
        const dy = y + 0.5 - c;
        const r = Math.hypot(dx, dy);
        if (r > rMax) {
          this.tmp[i] = 0;
          continue;
        }
        const swirlX = -dy * this.swirl * dt * (1 - (r / rMax) ** 2);
        const swirlY = dx * this.swirl * dt * (1 - (r / rMax) ** 2);
        const sx = x - (this.vx[i] ?? 0) * dt + swirlX;
        const sy = y - (this.vy[i] ?? 0) * dt + swirlY;
        this.tmp[i] = sample(this.foam, sx, sy);
      }
    }
    this.foam.set(this.tmp);
  }

  private diffuse(amount: number) {
    const a = amount;
    for (let y = 1; y < SIM - 1; y++) {
      for (let x = 1; x < SIM - 1; x++) {
        const i = y * SIM + x;
        const n =
          (this.foam[i - 1] ?? 0) +
          (this.foam[i + 1] ?? 0) +
          (this.foam[i - SIM] ?? 0) +
          (this.foam[i + SIM] ?? 0);
        this.tmp[i] = (this.foam[i] ?? 0) * (1 - a) + (n / 4) * a;
      }
    }
    this.foam.set(this.tmp);
  }

  private damp(dt: number, whisking: boolean) {
    const fv = Math.exp(-(whisking ? 1.2 : 2.4) * dt);
    const ff = Math.exp(-(whisking ? 0.02 : 0.08) * dt);
    const c = SIM / 2;
    const rMax = SIM * 0.48;
    for (let y = 0; y < SIM; y++) {
      for (let x = 0; x < SIM; x++) {
        const i = y * SIM + x;
        const dx = x + 0.5 - c;
        const dy = y + 0.5 - c;
        const r = Math.hypot(dx, dy);
        if (r > rMax) {
          this.foam[i] = 0;
          this.vx[i] = 0;
          this.vy[i] = 0;
          continue;
        }
        this.vx[i] = (this.vx[i] ?? 0) * fv;
        this.vy[i] = (this.vy[i] ?? 0) * fv;
        const edge = Math.max(0, r - rMax * 0.9) / (rMax * 0.1);
        this.foam[i] = (this.foam[i] ?? 0) * ff * (1 - edge * 0.35);
      }
    }
  }

  private blendPattern(t: number) {
    if (!this.pattern) return;
    const c = SIM / 2;
    const rMax = SIM * 0.48;
    const k = this.reduced ? 1 : smoothstep(0, 1, t);
    for (let y = 0; y < SIM; y++) {
      for (let x = 0; x < SIM; x++) {
        const dx = (x + 0.5 - c) / rMax;
        const dy = (y + 0.5 - c) / rMax;
        const r = Math.hypot(dx, dy);
        if (r > 1) continue;
        const wave = this.reduced ? 1 : smoothstep(0, 1, k * 1.35 - r * 0.55);
        const i = y * SIM + x;
        const target = this.pattern[i] ?? 0.7;
        this.foam[i] = lerp(this.foam[i] ?? 0, target, wave * 0.92);
      }
    }
  }

  renderTea() {
    const data = this.pixels.data;
    const c = SIM / 2;
    const rMax = SIM * 0.48;
    const fill = this.fill;
    const lightX = -0.45;
    const lightY = -0.72;

    for (let y = 0; y < SIM; y++) {
      for (let x = 0; x < SIM; x++) {
        const i = (y * SIM + x) * 4;
        const dx = (x + 0.5 - c) / rMax;
        const dy = (y + 0.5 - c) / rMax;
        const r = Math.hypot(dx, dy);
        if (r > 1) {
          data[i] = 0;
          data[i + 1] = 0;
          data[i + 2] = 0;
          data[i + 3] = 0;
          continue;
        }

        const meniscus = smoothstep(0.86, 1, r);
        const h = (this.foam[y * SIM + x] ?? 0) * fill;
        const hx = (sample(this.foam, x + 1, y) - sample(this.foam, x - 1, y)) * 3;
        const hy = (sample(this.foam, x, y + 1) - sample(this.foam, x, y - 1)) * 3;
        const nx = -hx;
        const ny = -hy;
        const nz = 1;
        const inv = 1 / Math.hypot(nx, ny, nz);
        const ndot = Math.max(0, (nx * inv * lightX + ny * inv * lightY + nz * inv * 0.65));

        // liquor
        const lr = 44 + r * 18;
        const lg = 36 + r * 10;
        const lb = 22 + r * 6;

        let cr: number;
        let cg: number;
        let cb: number;
        if (h < 0.08) {
          const k = h / 0.08;
          cr = lerp(lr, 122, k);
          cg = lerp(lg, 108, k);
          cb = lerp(lb, 72, k);
        } else if (h < 0.28) {
          const k = (h - 0.08) / 0.2;
          cr = lerp(122, 214, k);
          cg = lerp(108, 204, k);
          cb = lerp(72, 176, k);
        } else {
          const k = Math.min(1, (h - 0.28) / 0.45);
          cr = lerp(214, 247, k);
          cg = lerp(204, 241, k);
          cb = lerp(176, 226, k);
        }

        const shade = 0.72 + ndot * 0.4;
        cr *= shade;
        cg *= shade;
        cb *= shade;

        const spec = h > 0.25 ? ndot ** 18 * h * 55 : ndot ** 28 * 18;
        cr += spec;
        cg += spec;
        cb += spec * 0.9;

        // window caustic
        const cau = Math.max(0, 1 - Math.hypot(dx + 0.28, dy + 0.32) * 1.6) * (0.08 + h * 0.1);
        cr += cau * 40;
        cg += cau * 36;
        cb += cau * 28;

        cr = lerp(cr, 22, meniscus * 0.55);
        cg = lerp(cg, 16, meniscus * 0.55);
        cb = lerp(cb, 10, meniscus * 0.55);

        const alpha = Math.min(255, 230 + fill * 25);
        data[i] = clamp(cr, 0, 255);
        data[i + 1] = clamp(cg, 0, 255);
        data[i + 2] = clamp(cb, 0, 255);
        data[i + 3] = alpha * (r > 0.97 ? 1 - (r - 0.97) / 0.03 : 1);
      }
    }

    this.teaCtx.putImageData(this.pixels, 0, 0);

    this.teaCtx.save();
    this.teaCtx.globalCompositeOperation = "lighter";
    for (const b of this.bubbles) {
      const p = 1 - b.life / b.max;
      const sx = c + b.x * rMax;
      const sy = c + b.y * rMax;
      this.teaCtx.fillStyle = `rgba(255,248,236,${0.22 * p})`;
      this.teaCtx.beginPath();
      this.teaCtx.arc(sx, sy, b.r * SIM, 0, Math.PI * 2);
      this.teaCtx.fill();
    }
    this.teaCtx.restore();

    return this.teaCanvas;
  }
}

function sample(f: Float32Array, x: number, y: number) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const tx = x - x0;
  const ty = y - y0;
  const a = at(f, x0, y0);
  const b = at(f, x1, y0);
  const c = at(f, x0, y1);
  const d = at(f, x1, y1);
  return lerp(lerp(a, b, tx), lerp(c, d, tx), ty);
}

function at(f: Float32Array, x: number, y: number) {
  if (x < 0 || y < 0 || x >= SIM || y >= SIM) return 0;
  return f[y * SIM + x] ?? 0;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

function smoothstep(e0: number, e1: number, x: number) {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}
