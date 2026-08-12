import type { PatternDef, PatternId, QualityId } from "./types";

export const PATTERNS: Record<PatternId, PatternDef> = {
  moon: {
    id: "moon",
    title: "一轮新月",
    verses: ["新月如钩挂乳花", "半盏清辉照夜茶"],
  },
  mountain: {
    id: "mountain",
    title: "远山横黛",
    verses: ["远山如眉横秋水", "一抹青黛入茶心"],
  },
  plum: {
    id: "plum",
    title: "暗香疏影",
    verses: ["疏影横斜水清浅", "暗香浮动月黄昏"],
  },
  crane: {
    id: "crane",
    title: "孤鹤横江",
    verses: ["孤鹤横江踏雪归", "一声清唳破茶烟"],
  },
  bamboo: {
    id: "bamboo",
    title: "修竹数竿",
    verses: ["数竿修竹倚窗绿", "风过茶面起清音"],
  },
  cloud: {
    id: "cloud",
    title: "行云流水",
    verses: ["行云流水本无意", "却在瓯中自成诗"],
  },
  lotus: {
    id: "lotus",
    title: "出水芙蓉",
    verses: ["清水芙蓉出天然", "一朵乳花照玉盏"],
  },
  fish: {
    id: "fish",
    title: "游鱼吹絮",
    verses: ["游鱼吹絮春池暖", "细沫翻成水底云"],
  },
  rain: {
    id: "rain",
    title: "雨打芭蕉",
    verses: ["雨打芭蕉夜初长", "点点茶声入梦凉"],
  },
  pavilion: {
    id: "pavilion",
    title: "水亭待月",
    verses: ["水亭待月人未至", "先有清辉满一瓯"],
  },
  swallow: {
    id: "swallow",
    title: "双燕归来",
    verses: ["双燕归来认旧梁", "茶烟轻飏画堂东"],
  },
  snow: {
    id: "snow",
    title: "茶烟雪乳",
    verses: ["茶烟轻扬雪乳生", "击拂千转为一人"],
  },
};

export const QUALITY: Record<QualityId, { label: string; hint: string }> = {
  yunjiao: { label: "云脚初生", hint: "沫尚薄，云脚未定" },
  mobo: { label: "沫饽成花", hint: "饽沫初凝，已可观花" },
  xueru: { label: "雪乳盈盏", hint: "雪乳满瓯，乳花欲活" },
  ruhua: { label: "乳花绝品", hint: "击拂入神，乳花绝品" },
};

export function qualityFromFoam(foam: number): QualityId {
  if (foam >= 0.62) return "ruhua";
  if (foam >= 0.42) return "xueru";
  if (foam >= 0.24) return "mobo";
  return "yunjiao";
}

function fillBase(ctx: CanvasRenderingContext2D, s: number, tone = 236) {
  ctx.fillStyle = `rgb(${tone},${tone - 4},${tone - 16})`;
  ctx.fillRect(0, 0, s, s);
}

function ink(ctx: CanvasRenderingContext2D, a = 0.88) {
  ctx.strokeStyle = `rgba(24,18,14,${a})`;
  ctx.fillStyle = `rgba(24,18,14,${a})`;
}

export function drawPatternMask(id: PatternId, size: number): Float32Array {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return new Float32Array(size * size).fill(0.7);
  ctx.clearRect(0, 0, size, size);
  fillBase(ctx, size, 240);
  const S = size;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = S * 0.02;

  switch (id) {
    case "moon": {
      ink(ctx, 0.18);
      ctx.beginPath();
      ctx.arc(S * 0.5, S * 0.52, S * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(S * 0.6, S * 0.46, S * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      ink(ctx, 0.55);
      ctx.lineWidth = S * 0.012;
      ctx.beginPath();
      ctx.arc(S * 0.46, S * 0.55, S * 0.22, 0.45, 2.4);
      ctx.stroke();
      break;
    }
    case "mountain": {
      ink(ctx, 0.22);
      mountainRange(ctx, S, 0.62, 0.18, 3);
      ink(ctx, 0.38);
      mountainRange(ctx, S, 0.7, 0.16, 4);
      ink(ctx, 0.55);
      mountainRange(ctx, S, 0.78, 0.14, 5);
      ctx.strokeStyle = "rgba(32,26,20,0.28)";
      ctx.lineWidth = S * 0.008;
      ctx.beginPath();
      ctx.moveTo(S * 0.12, S * 0.8);
      ctx.quadraticCurveTo(S * 0.5, S * 0.76, S * 0.88, S * 0.82);
      ctx.stroke();
      break;
    }
    case "plum": {
      branch(ctx, S);
      blossom(ctx, S * 0.38, S * 0.36, S * 0.07);
      blossom(ctx, S * 0.56, S * 0.28, S * 0.055);
      blossom(ctx, S * 0.48, S * 0.5, S * 0.048);
      blossom(ctx, S * 0.68, S * 0.42, S * 0.042);
      blossom(ctx, S * 0.3, S * 0.52, S * 0.036);
      break;
    }
    case "crane": {
      ink(ctx, 0.62);
      ctx.lineWidth = S * 0.018;
      ctx.beginPath();
      ctx.moveTo(S * 0.3, S * 0.7);
      ctx.quadraticCurveTo(S * 0.36, S * 0.48, S * 0.5, S * 0.42);
      ctx.quadraticCurveTo(S * 0.62, S * 0.38, S * 0.66, S * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(S * 0.5, S * 0.42);
      ctx.quadraticCurveTo(S * 0.7, S * 0.36, S * 0.78, S * 0.48);
      ctx.quadraticCurveTo(S * 0.72, S * 0.58, S * 0.58, S * 0.56);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(S * 0.68, S * 0.27, S * 0.028, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = S * 0.01;
      ctx.beginPath();
      ctx.moveTo(S * 0.7, S * 0.25);
      ctx.lineTo(S * 0.78, S * 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(S * 0.32, S * 0.7);
      ctx.lineTo(S * 0.28, S * 0.8);
      ctx.moveTo(S * 0.34, S * 0.7);
      ctx.lineTo(S * 0.38, S * 0.8);
      ctx.stroke();
      break;
    }
    case "bamboo": {
      ink(ctx, 0.58);
      bambooStalk(ctx, S, S * 0.34, 6);
      bambooStalk(ctx, S, S * 0.5, 7);
      bambooStalk(ctx, S, S * 0.64, 5);
      break;
    }
    case "cloud": {
      ink(ctx, 0.28);
      cloudBand(ctx, S, 0.34, 0.1);
      ink(ctx, 0.4);
      cloudBand(ctx, S, 0.5, 0.12);
      ink(ctx, 0.32);
      cloudBand(ctx, S, 0.66, 0.09);
      break;
    }
    case "lotus": {
      ink(ctx, 0.72);
      const cx = S * 0.5;
      const cy = S * 0.48;
      ctx.lineWidth = S * 0.016;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - 0.4;
        ctx.beginPath();
        ctx.ellipse(
          cx + Math.cos(a) * S * 0.13,
          cy + Math.sin(a) * S * 0.11,
          S * 0.1,
          S * 0.042,
          a,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ink(ctx, 0.35);
      ctx.beginPath();
      ctx.arc(cx, cy, S * 0.035, 0, Math.PI * 2);
      ctx.fill();
      ink(ctx, 0.7);
      ctx.lineWidth = S * 0.014;
      ctx.beginPath();
      ctx.moveTo(cx, cy + S * 0.04);
      ctx.quadraticCurveTo(cx - S * 0.04, cy + S * 0.22, cx, cy + S * 0.3);
      ctx.stroke();
      leaf(ctx, S * 0.3, S * 0.7, S * 0.12, -0.6);
      leaf(ctx, S * 0.7, S * 0.72, S * 0.1, 0.5);
      break;
    }
    case "fish": {
      fishShape(ctx, S, S * 0.4, S * 0.5, 1);
      fishShape(ctx, S, S * 0.64, S * 0.4, -1);
      break;
    }
    case "rain": {
      ink(ctx, 0.5);
      ctx.lineWidth = S * 0.016;
      ctx.beginPath();
      ctx.moveTo(S * 0.22, S * 0.58);
      ctx.quadraticCurveTo(S * 0.48, S * 0.22, S * 0.78, S * 0.4);
      ctx.quadraticCurveTo(S * 0.55, S * 0.48, S * 0.28, S * 0.62);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(S * 0.48, S * 0.34);
      ctx.quadraticCurveTo(S * 0.62, S * 0.5, S * 0.5, S * 0.7);
      ctx.stroke();
      ink(ctx, 0.35);
      ctx.lineWidth = S * 0.01;
      for (let i = 0; i < 14; i++) {
        const x = S * (0.18 + (i % 7) * 0.1);
        const y = S * (0.18 + Math.floor(i / 7) * 0.16);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + S * 0.02, y + S * 0.06);
        ctx.stroke();
      }
      break;
    }
    case "pavilion": {
      ink(ctx, 0.2);
      ctx.beginPath();
      ctx.arc(S * 0.7, S * 0.3, S * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ink(ctx, 0.55);
      ctx.lineWidth = S * 0.014;
      const px = S * 0.42;
      const py = S * 0.52;
      ctx.beginPath();
      ctx.moveTo(px - S * 0.16, py);
      ctx.lineTo(px, py - S * 0.12);
      ctx.lineTo(px + S * 0.16, py);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px - S * 0.1, py);
      ctx.lineTo(px - S * 0.1, py + S * 0.14);
      ctx.lineTo(px + S * 0.1, py + S * 0.14);
      ctx.lineTo(px + S * 0.1, py);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(S * 0.16, S * 0.72);
      ctx.quadraticCurveTo(S * 0.5, S * 0.66, S * 0.86, S * 0.74);
      ctx.stroke();
      break;
    }
    case "swallow": {
      swallow(ctx, S, S * 0.38, S * 0.4, 0.2);
      swallow(ctx, S, S * 0.62, S * 0.52, -0.35);
      break;
    }
    case "snow": {
      ink(ctx, 0.18);
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        const a = (i / 9) * Math.PI * 2;
        ctx.ellipse(
          S * 0.5 + Math.cos(a) * S * 0.16,
          S * 0.5 + Math.sin(a) * S * 0.14,
          S * 0.16,
          S * 0.07,
          a,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
      break;
    }
  }

  const { data } = ctx.getImageData(0, 0, size, size);
  const out = new Float32Array(size * size);
  for (let i = 0; i < out.length; i++) {
    const r = data[i * 4] ?? 200;
    const a = (data[i * 4 + 3] ?? 255) / 255;
    const lum = r / 255;
    out[i] = 0.1 + lum * 0.86 * a;
  }
  return out;
}

function mountainRange(
  ctx: CanvasRenderingContext2D,
  s: number,
  base: number,
  amp: number,
  peaks: number,
) {
  ctx.beginPath();
  ctx.moveTo(0, s);
  ctx.lineTo(0, s * base);
  for (let i = 0; i <= peaks; i++) {
    const x = (i / peaks) * s;
    const y = s * (base - amp * (i % 2 === 0 ? 0.45 : 1) * (0.7 + (i % 3) * 0.12));
    const nx = ((i + 0.5) / peaks) * s;
    const ny = s * (base - amp * 0.25);
    ctx.quadraticCurveTo(x, y, nx, ny);
  }
  ctx.lineTo(s, s);
  ctx.closePath();
  ctx.fill();
}

function branch(ctx: CanvasRenderingContext2D, s: number) {
  ink(ctx, 0.62);
  ctx.lineWidth = s * 0.02;
  ctx.beginPath();
  ctx.moveTo(s * 0.18, s * 0.78);
  ctx.quadraticCurveTo(s * 0.3, s * 0.5, s * 0.52, s * 0.34);
  ctx.quadraticCurveTo(s * 0.68, s * 0.24, s * 0.82, s * 0.22);
  ctx.stroke();
  ctx.lineWidth = s * 0.012;
  ctx.beginPath();
  ctx.moveTo(s * 0.48, s * 0.38);
  ctx.quadraticCurveTo(s * 0.42, s * 0.3, s * 0.32, s * 0.28);
  ctx.stroke();
}

function blossom(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ink(ctx, 0.5);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(
      x + Math.cos(a) * r * 0.7,
      y + Math.sin(a) * r * 0.7,
      r * 0.55,
      r * 0.32,
      a,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
}

function bambooStalk(
  ctx: CanvasRenderingContext2D,
  s: number,
  x: number,
  segs: number,
) {
  ctx.lineWidth = s * 0.018;
  const top = s * 0.16;
  const bot = s * 0.82;
  const h = (bot - top) / segs;
  ctx.beginPath();
  ctx.moveTo(x, bot);
  ctx.lineTo(x, top);
  ctx.stroke();
  ctx.lineWidth = s * 0.01;
  for (let i = 1; i < segs; i++) {
    const y = bot - i * h;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.018, y);
    ctx.lineTo(x + s * 0.018, y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x, top + h * 0.4);
  ctx.quadraticCurveTo(x + s * 0.08, top, x + s * 0.12, top + h * 0.2);
  ctx.moveTo(x, top + h * 1.2);
  ctx.quadraticCurveTo(x - s * 0.08, top + h * 0.7, x - s * 0.11, top + h);
  ctx.stroke();
}

function cloudBand(
  ctx: CanvasRenderingContext2D,
  s: number,
  y: number,
  amp: number,
) {
  ctx.lineWidth = s * 0.014;
  ctx.beginPath();
  ctx.moveTo(s * 0.12, s * y);
  for (let i = 0; i < 5; i++) {
    const x = s * (0.12 + i * 0.18);
    ctx.quadraticCurveTo(
      x + s * 0.08,
      s * (y - amp * (i % 2 === 0 ? 1 : 0.4)),
      x + s * 0.18,
      s * y,
    );
  }
  ctx.stroke();
}

function leaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.45, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function fishShape(
  ctx: CanvasRenderingContext2D,
  s: number,
  x: number,
  y: number,
  dir: number,
) {
  ink(ctx, 0.55);
  ctx.lineWidth = s * 0.012;
  ctx.beginPath();
  ctx.ellipse(x, y, s * 0.11, s * 0.05, dir * 0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - dir * s * 0.1, y);
  ctx.lineTo(x - dir * s * 0.16, y - s * 0.04);
  ctx.lineTo(x - dir * s * 0.16, y + s * 0.04);
  ctx.closePath();
  ctx.stroke();
}

function swallow(
  ctx: CanvasRenderingContext2D,
  s: number,
  x: number,
  y: number,
  rot: number,
) {
  ink(ctx, 0.58);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.lineWidth = s * 0.012;
  ctx.beginPath();
  ctx.moveTo(-s * 0.08, 0);
  ctx.quadraticCurveTo(0, -s * 0.02, s * 0.09, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-s * 0.06, -s * 0.05);
  ctx.moveTo(0, 0);
  ctx.lineTo(-s * 0.05, s * 0.045);
  ctx.stroke();
  ctx.restore();
}
