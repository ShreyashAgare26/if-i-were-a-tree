import { maturity, type Species } from "./trees";

const DISPLAY = '"Shippori Mincho", "Hiragino Mincho ProN", serif';
const TEXT = '"Zen Kaku Gothic New", system-ui, sans-serif';
const PAPER = "#f1e7c8";
const INK = "#141414";
const SEAL = "#c2412d";
const SEAL_INK = "#f8ecd8";

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  let line = "";
  for (const word of text.split(" ")) {
    if (line && g.measureText(`${line} ${word}`).width > max) {
      g.fillText(line, x, y);
      y += lh;
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  g.fillText(line, x, y);
  return y + lh;
}

/** Washi fibre: faint speckle and long fibres over a paper fill. */
function paper(g: CanvasRenderingContext2D, w: number, h: number) {
  g.fillStyle = PAPER;
  g.fillRect(0, 0, w, h);
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < (w * h) / 900; i++) {
    g.fillStyle = `rgba(120,95,50,${0.04 + r() * 0.06})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5);
  }
  g.strokeStyle = "rgba(150,120,70,0.12)";
  g.lineWidth = 0.8;
  for (let i = 0; i < (w * h) / 9000; i++) {
    const x = r() * w;
    const y = r() * h;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + r() * 30 - 15, y + r() * 30 - 15, x + r() * 50 - 25, y + r() * 50 - 25);
    g.stroke();
  }
}

/** A vermilion seal with an uneven inked edge. */
function seal(g: CanvasRenderingContext2D, x: number, y: number, size: number, lines: string[]) {
  g.save();
  g.translate(x + size / 2, y + size / 2);
  g.rotate(-0.07);
  g.fillStyle = SEAL;
  g.beginPath();
  g.roundRect(-size / 2, -size / 2, size, size, size * 0.07);
  g.fill();
  g.strokeStyle = SEAL_INK;
  g.globalAlpha = 0.75;
  g.lineWidth = size * 0.025;
  g.strokeRect(-size / 2 + size * 0.07, -size / 2 + size * 0.07, size * 0.86, size * 0.86);
  g.globalAlpha = 1;
  g.fillStyle = SEAL_INK;
  g.textAlign = "center";
  g.font = `800 ${size * 0.24}px ${DISPLAY}`;
  g.fillText(lines[0], 0, -size * 0.02);
  g.font = `800 ${size * 0.2}px ${DISPLAY}`;
  g.fillText(lines[1], 0, size * 0.24);
  // Worn ink: knock out a scatter of specks.
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 90; i++) {
    g.globalAlpha = 0.25 + Math.random() * 0.5;
    g.beginPath();
    g.arc((Math.random() - 0.5) * size, (Math.random() - 0.5) * size, Math.random() * size * 0.018, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** A vertical paper cartouche with a double ink border, text running top to bottom. */
function cartouche(g: CanvasRenderingContext2D, right: number, top: number, text: string, px: number, fill = PAPER) {
  g.font = `800 ${px}px ${DISPLAY}`;
  const len = g.measureText(text).width;
  const w = px * 1.9;
  const h = len + px * 1.4;
  const x = right - w;
  g.save();
  g.shadowColor = "rgba(0,0,0,0.35)";
  g.shadowBlur = 22;
  g.shadowOffsetY = 8;
  g.fillStyle = fill;
  g.fillRect(x, top, w, h);
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.strokeRect(x + 1.5, top + 1.5, w - 3, h - 3);
  g.lineWidth = 1.5;
  g.strokeRect(x + 7, top + 7, w - 14, h - 14);
  g.save();
  g.translate(x + w / 2, top + px * 0.7);
  g.rotate(Math.PI / 2);
  g.fillStyle = INK;
  g.textBaseline = "middle";
  g.fillText(text, 0, 0);
  g.restore();
  return x;
}

interface PosterText { head: string; sub: string; foot: string; title: string; years: string; seal: [string, string] }

/** 1080x1350 print: the scene inside a paper margin, cartouche, colophon and seal. */
export async function makePoster(shot: HTMLCanvasElement, t: PosterText) {
  await document.fonts.ready;
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1350;
  const g = c.getContext("2d")!;
  paper(g, c.width, c.height);
  const m = 36;
  g.drawImage(shot, m, m, c.width - 2 * m, c.height - 2 * m);
  const fade = g.createLinearGradient(0, 820, 0, c.height - m);
  fade.addColorStop(0, "rgba(8,14,32,0)");
  fade.addColorStop(0.55, "rgba(8,14,32,0.72)");
  fade.addColorStop(1, "rgba(8,14,32,0.9)");
  g.fillStyle = fade;
  g.fillRect(m, 820, c.width - 2 * m, c.height - 820 - m);
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.strokeRect(m - 1, m - 1, c.width - 2 * m + 2, c.height - 2 * m + 2);

  const left = cartouche(g, c.width - m - 30, m + 30, "If I were a tree", 34);
  cartouche(g, left - 10, m + 30, t.title, 26, "#e2d3ab");

  g.fillStyle = PAPER;
  g.font = `800 64px ${DISPLAY}`;
  let y = wrap(g, t.head, m + 40, 1065, 720, 74);
  g.font = `500 28px ${TEXT}`;
  g.fillStyle = "rgba(241,231,200,0.9)";
  y = wrap(g, t.sub, m + 40, y + 4, 720, 40);
  g.font = `400 20px ${TEXT}`;
  g.fillStyle = "rgba(241,231,200,0.7)";
  g.fillText(t.foot, m + 40, c.height - m - 34);
  seal(g, c.width - m - 150, c.height - m - 160, 120, t.seal);
  return new Promise<Blob>((ok) => c.toBlob((b) => ok(b!), "image/png"));
}

/** A tree-ring cross-section printed in two woods and ink: one ring per year, wide when growth was fast. */
export function drawRings(c: HTMLCanvasElement, s: Species, age: number, born: Date) {
  const W = 1080;
  const year = born.getFullYear();
  c.width = c.height = W;
  const g = c.getContext("2d")!;
  paper(g, W, W);
  g.fillStyle = INK;
  g.textAlign = "center";
  g.font = `800 60px ${DISPLAY}`;
  g.fillText("My rings", W / 2, 104);
  const n = Math.max(1, Math.floor(age));
  g.font = `500 24px ${TEXT}`;
  g.fillStyle = "rgba(20,20,20,0.7)";

  if (s.crown === "palm") {
    g.font = `700 36px ${DISPLAY}`;
    g.fillStyle = INK;
    g.fillText(`${s.name}s don't make rings.`, W / 2, W / 2 - 20);
    g.font = `500 24px ${TEXT}`;
    g.fillStyle = "rgba(20,20,20,0.7)";
    g.fillText("Palms are closer to grass than to trees: their trunks never thicken.", W / 2, W / 2 + 28);
    g.fillText(`${n} years · born ${year}`, W / 2, W - 64);
    seal(g, W - 170, W - 190, 96, [String(year), `${born.getMonth() + 1}·${born.getDate()}`]);
    return;
  }
  g.fillText(`${n} ring${n === 1 ? "" : "s"} · ${s.name} · born ${year}`, W / 2, W - 56);

  const noise = (i: number) => 0.75 + 0.5 * Math.abs((Math.sin(i * 12.9898 + year) * 43758.5453) % 1);
  const widths = Array.from({ length: n }, (_, y) => (maturity(s, y + 1) - maturity(s, y)) * noise(y));
  const total = widths.reduce((a, b) => a + b, 0);
  const R = 350;
  const cx = W / 2;
  const cy = W / 2 + 6;
  const radii: number[] = [];
  let acc = 6;
  for (const w of widths) radii.push((acc += (w / total) * (R - 6)));
  const wobble = (r: number, a: number) => r * (1 + 0.025 * Math.sin(3 * a + 1.3) + 0.015 * Math.sin(5 * a + 0.4) + 0.008 * Math.sin(11 * a + 2));
  const ring = (r: number) => {
    g.beginPath();
    for (let i = 0; i <= 200; i++) {
      const a = (i / 200) * Math.PI * 2;
      const rr = wobble(r, a);
      g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    g.closePath();
  };

  g.save();
  g.shadowColor = "rgba(40,25,5,0.35)";
  g.shadowBlur = 30;
  g.shadowOffsetY = 14;
  ring(R + 28);
  g.fillStyle = INK;
  g.fill();
  g.restore();
  ring(R + 20);
  g.fillStyle = s.bark;
  g.fill();
  ring(R + 6);
  g.fillStyle = "#7a4a2c";
  g.fill();
  for (let i = n - 1; i >= 0; i--) {
    ring(radii[i]);
    g.fillStyle = i % 2 ? "#e5c48f" : "#dab47c";
    g.fill();
    g.strokeStyle = "rgba(92,52,24,0.9)";
    g.lineWidth = Math.max(1, Math.min(5, (radii[i] - (radii[i - 1] ?? 0)) * 0.3));
    g.stroke();
  }
  g.fillStyle = "#5c3418";
  g.beginPath();
  g.arc(cx, cy, 4, 0, Math.PI * 2);
  g.fill();

  // A drying check, as in a real cut log.
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(cx + R * 0.58, cy - R * 0.66);
  g.lineTo(cx + R * 0.4, cy - R * 0.42);
  g.lineTo(cx + R * 0.31, cy - R * 0.34);
  g.stroke();

  // Label a handful of years along a ray to the lower right.
  const step = Math.max(10, Math.ceil(n / 7 / 10) * 10);
  const a = 0.55;
  g.font = `700 22px ${TEXT}`;
  g.textAlign = "left";
  for (let y = 0; y < n; y++) {
    const yr = year + y;
    if (y !== 0 && (yr % step !== 0 || radii[y - 1] < 46)) continue;
    const r = wobble(y === 0 ? 4 : radii[y - 1], a);
    const x = cx + Math.cos(a) * r;
    const yy = cy + Math.sin(a) * r;
    g.fillStyle = y === 0 ? SEAL : INK;
    g.beginPath();
    g.arc(x, yy, 5, 0, Math.PI * 2);
    g.fill();
    g.save();
    g.translate(x, yy);
    g.rotate(a);
    g.fillStyle = INK;
    g.fillText(y === 0 ? `born ${yr}` : String(yr), 10, -10);
    g.restore();
  }
  seal(g, W - 170, W - 190, 96, [String(year), `${born.getMonth() + 1}·${born.getDate()}`]);
}

export function download(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** Native share sheet with the image when the browser supports it, otherwise a download. */
export async function share(blob: Blob, name: string, text: string) {
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
  }
  download(blob, name);
}
