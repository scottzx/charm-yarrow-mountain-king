import { QUALITY } from "./patterns";
import type { TeaResult } from "./types";

export async function composeShareCard(
  bowlDataUrl: string,
  result: TeaResult,
  paperUrl: string,
): Promise<string> {
  const W = 1080;
  const H = 1620;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return bowlDataUrl;

  const paper = await loadImg(paperUrl);
  ctx.drawImage(paper, 0, 0, W, H);
  ctx.fillStyle = "rgba(20,17,14,0.08)";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#14110e";
  ctx.font = '500 36px "Songti SC", "STSong", "WenQuanYi Zen Hei", serif';
  ctx.textAlign = "center";
  ctx.fillText("点  茶  ·  茶  百  戏", W / 2, 150);

  const bowl = await loadImg(bowlDataUrl);
  const size = 760;
  const bx = (W - size) / 2;
  const by = 220;
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, by + size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(bowl, bx, by, size, size);
  ctx.restore();

  ctx.strokeStyle = "rgba(20,17,14,0.18)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(W / 2, by + size / 2, size / 2 + 6, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#14110e";
  ctx.font = '600 84px "Songti SC", "STSong", "WenQuanYi Zen Hei", serif';
  ctx.fillText(result.title, W / 2, 1120);

  ctx.globalAlpha = 0.72;
  ctx.font = '400 36px "Songti SC", "STSong", "WenQuanYi Zen Hei", serif';
  ctx.fillText(result.verses[0], W / 2, 1200);
  ctx.fillText(result.verses[1], W / 2, 1256);
  ctx.globalAlpha = 1;

  drawSeal(ctx, W - 220, 1320, result.quality);

  ctx.fillStyle = "rgba(20,17,14,0.45)";
  ctx.font = '400 26px "Songti SC", "STSong", "WenQuanYi Zen Hei", serif';
  ctx.fillText(QUALITY[result.quality].label, W / 2, 1500);

  return canvas.toDataURL("image/jpeg", 0.92);
}

function drawSeal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  _q: string,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((-8 * Math.PI) / 180);
  ctx.strokeStyle = "#8b3226";
  ctx.fillStyle = "rgba(139,50,38,0.08)";
  ctx.lineWidth = 4;
  ctx.strokeRect(-52, -52, 104, 104);
  ctx.strokeRect(-46, -46, 92, 92);
  ctx.fillStyle = "#8b3226";
  ctx.font = '600 36px "Songti SC", "STSong", "WenQuanYi Zen Hei", serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("点", 0, -16);
  ctx.fillText("茶", 0, 22);
  ctx.restore();
}

function loadImg(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("img"));
    img.src = src;
  });
}

export function downloadDataUrl(dataUrl: string, name: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = name;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}
