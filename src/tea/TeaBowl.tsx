import { useEffect, useRef } from "react";
import { asset } from "./assets";
import { FoamSim } from "./foamSim";
import type { Phase } from "./types";

type Props = {
  sim: FoamSim;
  phase: Phase;
  onWhisk: (x: number, y: number, px: number, py: number, dt: number) => void;
  onDown: () => void;
  onUp: () => void;
  whisking: boolean;
  compact?: boolean;
};

export function TeaBowl({ sim, phase, onWhisk, onDown, onUp, whisking, compact }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bowlRef = useRef<HTMLImageElement | null>(null);
  const pointer = useRef<{
    id: number;
    x: number;
    y: number;
    px: number;
    py: number;
    t: number;
  } | null>(null);
  const last = useRef(0);
  const raf = useRef(0);
  const callbacks = useRef({ onWhisk, onDown, onUp, phase, whisking });
  callbacks.current = { onWhisk, onDown, onUp, phase, whisking };

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = asset("tea/bowl.png");
    img.onload = () => {
      bowlRef.current = img;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const loop = (now: number) => {
      const prev = last.current || now;
      const dt = Math.min(0.05, (now - prev) / 1000);
      last.current = now;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const pouring = callbacks.current.phase === "pour";
      sim.step(dt, callbacks.current.whisking, pouring);
      drawFrame(ctx, w, h, sim, bowlRef.current, pointer.current, callbacks.current.phase);
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf.current);
  }, [sim]);

  const toNorm = (clientX: number, clientY: number) => {
    const wrap = wrapRef.current;
    if (!wrap) return { x: 0, y: 0 };
    const r = wrap.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2 + r.height * 0.013;
    const rad = Math.min(r.width, r.height) * 0.4;
    return { x: (clientX - cx) / rad, y: (clientY - cy) / rad };
  };

  const down = (e: React.PointerEvent) => {
    if (callbacks.current.phase !== "whisk" && callbacks.current.phase !== "settle") return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const n = toNorm(e.clientX, e.clientY);
    pointer.current = { id: e.pointerId, x: n.x, y: n.y, px: n.x, py: n.y, t: performance.now() / 1000 };
    callbacks.current.onDown();
  };

  const move = (e: React.PointerEvent) => {
    const p = pointer.current;
    if (!p || p.id !== e.pointerId) return;
    const n = toNorm(e.clientX, e.clientY);
    const t = performance.now() / 1000;
    const dt = Math.max(0.008, t - p.t);
    callbacks.current.onWhisk(n.x, n.y, p.x, p.y, dt);
    pointer.current = { id: p.id, x: n.x, y: n.y, px: p.x, py: p.y, t };
  };

  const up = (e: React.PointerEvent) => {
    if (!pointer.current || pointer.current.id !== e.pointerId) return;
    pointer.current = null;
    callbacks.current.onUp();
  };

  return (
    <div
      ref={wrapRef}
      className={
        compact
          ? "relative mx-auto aspect-square w-[min(64vw,340px)] touch-none select-none"
          : "relative mx-auto aspect-square w-[min(86vw,520px)] touch-none select-none"
      }
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  );
}

function drawFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  sim: FoamSim,
  bowl: HTMLImageElement | null,
  pointer: { x: number; y: number } | null,
  phase: Phase,
) {
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const outer = Math.min(w, h) * 0.48;
  const inner = outer * 0.84;
  const teaCy = cy + outer * 0.028;

  if (bowl) {
    const bw = outer * 2.08;
    ctx.drawImage(bowl, cx - bw / 2, cy - bw / 2, bw, bw);
  } else {
    ctx.fillStyle = "#1a1410";
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.fill();
  }

  const tea = sim.renderTea();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, teaCy, inner, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(tea, cx - inner, teaCy - inner, inner * 2, inner * 2);

  if (phase === "pour") {
    drawPour(ctx, cx, teaCy, inner, sim.pourT);
  }

  for (const s of sim.steam) {
    const p = 1 - s.life / s.max;
    ctx.fillStyle = `rgba(236,228,214,${0.14 * p})`;
    ctx.beginPath();
    ctx.ellipse(
      cx + s.x * inner,
      teaCy - inner * 0.15 + s.y * inner,
      inner * 0.08 * (1 + s.life),
      inner * 0.04,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();

  const shade = ctx.createRadialGradient(cx, teaCy, inner * 0.86, cx, teaCy, inner * 1.02);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(8,6,4,0.45)");
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(cx, teaCy, inner + 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(10,8,6,0.4)";
  ctx.lineWidth = Math.max(2, outer * 0.01);
  ctx.beginPath();
  ctx.arc(cx, teaCy, inner + 1, 0, Math.PI * 2);
  ctx.stroke();

  if (pointer && (phase === "whisk" || phase === "settle")) {
    drawWhisk(ctx, cx + pointer.x * inner, teaCy + pointer.y * inner, inner * 0.11);
  }
}

function drawPour(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  inner: number,
  t: number,
) {
  if (t > 1.7) return;
  const x = cx + inner * 0.08;
  ctx.strokeStyle = "rgba(186,198,204,0.55)";
  ctx.lineWidth = inner * 0.045;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, cy - inner * 1.15);
  ctx.lineTo(x, cy - inner * (0.15 - Math.min(0.2, t * 0.1)));
  ctx.stroke();
  ctx.fillStyle = "rgba(210,220,224,0.25)";
  ctx.beginPath();
  ctx.ellipse(x, cy - inner * 0.05, inner * 0.12, inner * 0.04, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawWhisk(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "rgba(196,168,112,0.7)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.15, Math.sin(a) * r * 0.15);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(160,130,78,0.85)";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
