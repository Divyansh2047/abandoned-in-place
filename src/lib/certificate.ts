// Canvas-rendered "Certificate of Space Archaeology" for the Abandoned in Place quiz.
// Draws a high-resolution (2000×1414, A4 landscape ratio) certificate and returns a PNG data URL.

export type CertificateData = {
  name: string;
  score: number;
  total: number;
  rank: string;
  date?: Date;
};

const W = 2000;
const H = 1414;

// Warm museum palette matching the site theme.
const GOLD_LIGHT = "#f6e3b4";
const GOLD = "#e9c46a";
const GOLD_DEEP = "#d4a373";
const GOLD_RUST = "#b08968";
const CREAM = "#f0e7d3";
const MUTED = "#a89e8c";

const SERIF = 'Georgia, "Times New Roman", "Palatino Linotype", serif';
const MONO = '"Cascadia Mono", Menlo, Consolas, "Courier New", monospace';

function goldGradient(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, GOLD_LIGHT);
  g.addColorStop(0.35, GOLD);
  g.addColorStop(0.62, GOLD_DEEP);
  g.addColorStop(1, GOLD_LIGHT);
  return g;
}

function drawStars(ctx: CanvasRenderingContext2D, rng: () => number) {
  for (let i = 0; i < 170; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const r = rng() * 1.9 + 0.4;
    const a = rng() * 0.55 + 0.12;
    ctx.globalAlpha = a;
    ctx.fillStyle = rng() > 0.85 ? GOLD : CREAM;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// A deterministic pseudo-random generator so every certificate looks the same for the same seed.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawBackdrop(ctx: CanvasRenderingContext2D) {
  // Deep warm space gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0e0b07");
  bg.addColorStop(0.45, "#1a140c");
  bg.addColorStop(1, "#0d0a06");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Central radial glow
  const glow = ctx.createRadialGradient(W / 2, H * 0.42, 60, W / 2, H * 0.42, W * 0.62);
  glow.addColorStop(0, "rgba(233,196,106,0.10)");
  glow.addColorStop(0.5, "rgba(212,163,115,0.045)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Faint orbit arcs
  const rng = mulberry32(2026);
  drawStars(ctx, rng);
  ctx.save();
  ctx.translate(W / 2, H * 0.42);
  ctx.strokeStyle = "rgba(233,196,106,0.10)";
  ctx.lineWidth = 2;
  for (const [rx, ry, rot] of [
    [620, 200, -0.32],
    [780, 260, -0.32],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, rot, 0, Math.PI * 2);
    ctx.stroke();
  }
  // tiny satellite dot on the outer orbit
  ctx.fillStyle = "rgba(246,227,180,0.65)";
  ctx.beginPath();
  ctx.arc(Math.cos(-0.9) * 780, Math.sin(-0.9) * 260, 6, 0, Math.PI * 2);
  ctx.fill();
  // moon silhouette, lower left
  ctx.fillStyle = "rgba(240,231,211,0.07)";
  ctx.beginPath();
  ctx.arc(240, H - 220, 130, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(240,231,211,0.05)";
  ctx.beginPath();
  ctx.arc(W - 260, H - 300, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBorders(ctx: CanvasRenderingContext2D) {
  // Outer gold frame
  ctx.save();
  ctx.strokeStyle = goldGradient(ctx, 0, 0, W, H);
  ctx.lineWidth = 7;
  ctx.strokeRect(42, 42, W - 84, H - 84);
  // Inner thin frame
  ctx.strokeStyle = "rgba(233,196,106,0.45)";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(60, 60, W - 120, H - 120);
  // Corner brackets
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  const L = 64;
  const corners: [number, number, number, number][] = [
    [42, 42, 1, 1],
    [W - 42, 42, -1, 1],
    [42, H - 42, 1, -1],
    [W - 42, H - 42, -1, -1],
  ];
  for (const [cx, cy, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * L, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * L);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);

  // Ribbon tails
  ctx.fillStyle = GOLD_DEEP;
  ctx.beginPath();
  ctx.moveTo(-46, r * 0.55);
  ctx.lineTo(-78, r + 66);
  ctx.lineTo(-34, r + 44);
  ctx.lineTo(-8, r + 70);
  ctx.lineTo(-10, r * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(46, r * 0.55);
  ctx.lineTo(78, r + 66);
  ctx.lineTo(34, r + 44);
  ctx.lineTo(8, r + 70);
  ctx.lineTo(10, r * 0.62);
  ctx.closePath();
  ctx.fill();

  // Outer metallic ring
  ctx.strokeStyle = goldGradient(ctx, cx - r, cy - r, cx + r, cy + r);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Dashed inner ring
  ctx.setLineDash([6, 7]);
  ctx.strokeStyle = "rgba(246,227,180,0.75)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, r - 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Fill disc
  const disc = ctx.createRadialGradient(0, -r * 0.3, 10, 0, 0, r - 8);
  disc.addColorStop(0, "rgba(233,196,106,0.22)");
  disc.addColorStop(1, "rgba(233,196,106,0.04)");
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(0, 0, r - 10, 0, Math.PI * 2);
  ctx.fill();

  // Circular text
  const label = "SPACE ARCHAEOLOGY GUILD ✦ ABANDONED IN PLACE ✦ ";
  ctx.fillStyle = GOLD_LIGHT;
  ctx.font = `600 24px ${MONO}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const step = (Math.PI * 2) / label.length;
  for (let i = 0; i < label.length; i++) {
    const ch = label[i];
    ctx.save();
    ctx.rotate(i * step);
    ctx.translate(0, -(r - 44));
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  }

  // Central star + laurel hint
  ctx.fillStyle = goldGradient(ctx, -40, -40, 40, 40);
  ctx.beginPath();
  const spikes = 5;
  const outer = 52;
  const inner = 21;
  for (let i = 0; i < spikes * 2; i++) {
    const rad = (i % 2 === 0 ? outer : inner) * (i % 2 === 0 ? 1 : 1);
    const ang = (Math.PI / spikes) * i - Math.PI / 2;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(240,231,211,0.85)";
  ctx.font = `700 20px ${MONO}`;
  ctx.fillText("EST. 2026", 0, 84);
  ctx.restore();
}

function drawDivider(ctx: CanvasRenderingContext2D, cx: number, y: number, half: number) {
  ctx.save();
  ctx.strokeStyle = "rgba(233,196,106,0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - half, y);
  ctx.lineTo(cx - 26, y);
  ctx.moveTo(cx + 26, y);
  ctx.lineTo(cx + half, y);
  ctx.stroke();
  ctx.translate(cx, y);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(-8, -8, 16, 16);
  ctx.restore();
}

/** Renders the certificate and returns a PNG data URL. Must run in the browser. */
export function renderCertificate(data: CertificateData): string {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const date = data.date ?? new Date();
  drawBackdrop(ctx);
  drawBorders(ctx);

  ctx.textAlign = "center";

  // ── Top masthead ──────────────────────────────────────────────
  ctx.fillStyle = MUTED;
  ctx.font = `500 24px ${MONO}`;
  ctx.fillText("A B A N D O N E D   I N   P L A C E", W / 2, 150);
  ctx.fillStyle = GOLD;
  ctx.font = `600 22px ${MONO}`;
  ctx.fillText("NASA SPACE APPS CHALLENGE 2026 · STORYTELLING ARCHIVE", W / 2, 194);

  // ── Title ─────────────────────────────────────────────────────
  ctx.fillStyle = goldGradient(ctx, W / 2 - 500, 250, W / 2 + 500, 380);
  ctx.font = `700 118px ${SERIF}`;
  ctx.fillText("CERTIFICATE", W / 2, 356);
  ctx.fillStyle = CREAM;
  ctx.font = `400 40px ${SERIF}`;
  const sub = "OF  SPACE  ARCHAEOLOGY";
  ctx.fillText(sub, W / 2, 424);

  drawDivider(ctx, W / 2, 482, 300);

  // ── Certify line ──────────────────────────────────────────────
  ctx.fillStyle = MUTED;
  ctx.font = `italic 400 34px ${SERIF}`;
  ctx.fillText("This is to certify that", W / 2, 556);

  // ── Name ──────────────────────────────────────────────────────
  const displayName = data.name.trim().slice(0, 32) || "A Future Archaeologist";
  ctx.font = `700 96px ${SERIF}`;
  ctx.shadowColor = "rgba(233,196,106,0.35)";
  ctx.shadowBlur = 30;
  ctx.fillStyle = goldGradient(ctx, W / 2 - 520, 620, W / 2 + 520, 730);
  ctx.fillText(displayName, W / 2, 700);
  ctx.shadowBlur = 0;

  // Name underline flourish
  ctx.strokeStyle = "rgba(233,196,106,0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 340, 738);
  ctx.quadraticCurveTo(W / 2, 756, W / 2 + 340, 738);
  ctx.stroke();

  // ── Body ──────────────────────────────────────────────────────
  ctx.fillStyle = CREAM;
  ctx.font = `400 33px ${SERIF}`;
  ctx.fillText(
    "having voyaged through the archive of NASA's discarded equipment and completed the",
    W / 2,
    812,
  );
  ctx.fillStyle = GOLD_LIGHT;
  ctx.font = `italic 600 36px ${SERIF}`;
  ctx.fillText("Space Junk Quiz", W / 2, 862);

  // Score + rank pill row
  ctx.fillStyle = MUTED;
  ctx.font = `400 30px ${SERIF}`;
  ctx.fillText("with a final score of", W / 2, 918);

  ctx.font = `700 74px ${SERIF}`;
  ctx.fillStyle = goldGradient(ctx, W / 2 - 160, 940, W / 2 + 160, 1020);
  ctx.fillText(`${data.score} / ${data.total}`, W / 2, 1002);

  // Rank pill
  const rankText = data.rank.toUpperCase();
  ctx.font = `600 26px ${MONO}`;
  const rankW = Math.max(560, ctx.measureText(rankText).width + 180);
  const pillY = 1046;
  ctx.strokeStyle = "rgba(233,196,106,0.6)";
  ctx.lineWidth = 2;
  const pr = 34;
  ctx.beginPath();
  ctx.roundRect(W / 2 - rankW / 2, pillY, rankW, 66, pr);
  ctx.stroke();
  ctx.fillStyle = "rgba(233,196,106,0.10)";
  ctx.fill();
  ctx.fillStyle = GOLD_LIGHT;
  ctx.fillText(rankText, W / 2, pillY + 44);

  // ── Seal ──────────────────────────────────────────────────────
  drawSeal(ctx, W / 2, 1258, 108);

  // ── Date (left) ───────────────────────────────────────────────
  ctx.textAlign = "left";
  const dateX = 190;
  ctx.fillStyle = MUTED;
  ctx.font = `500 22px ${MONO}`;
  ctx.fillText("ISSUED ON", dateX, 1236);
  ctx.fillStyle = CREAM;
  ctx.font = `400 32px ${SERIF}`;
  const dateStr = date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  ctx.fillText(dateStr, dateX, 1284);
  ctx.strokeStyle = "rgba(240,231,211,0.35)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(dateX, 1306);
  ctx.lineTo(dateX + 330, 1306);
  ctx.stroke();
  ctx.fillStyle = MUTED;
  ctx.font = `500 20px ${MONO}`;
  ctx.fillText("EARTH · SOL III", dateX, 1340);

  // ── Signature (right) ─────────────────────────────────────────
  ctx.textAlign = "right";
  const sigX = W - 190;
  // Hand-drawn squiggle signature
  ctx.save();
  ctx.strokeStyle = goldGradient(ctx, sigX - 300, 1230, sigX, 1290);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sigX - 300, 1268);
  ctx.bezierCurveTo(sigX - 240, 1218, sigX - 200, 1300, sigX - 150, 1256);
  ctx.bezierCurveTo(sigX - 110, 1220, sigX - 80, 1292, sigX - 30, 1250);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sigX - 8, 1258, 12, 0, Math.PI * 1.6);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = MUTED;
  ctx.font = `500 22px ${MONO}`;
  ctx.fillText("THE CURATOR", sigX, 1236);
  ctx.fillStyle = CREAM;
  ctx.font = `italic 400 30px ${SERIF}`;
  ctx.fillText("Keeper of the Abandoned Archive", sigX, 1284);
  ctx.strokeStyle = "rgba(240,231,211,0.35)";
  ctx.beginPath();
  ctx.moveTo(sigX - 330, 1306);
  ctx.lineTo(sigX, 1306);
  ctx.stroke();
  ctx.fillStyle = MUTED;
  ctx.font = `500 20px ${MONO}`;
  ctx.fillText("SIGNED IN LOW EARTH ORBIT", sigX, 1340);

  return canvas.toDataURL("image/png");
}

/** Renders and downloads the certificate as a PNG file. */
export function downloadCertificate(data: CertificateData) {
  const url = renderCertificate(data);
  if (!url) return;
  const a = document.createElement("a");
  a.href = url;
  const safeName = data.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  a.download = `certificate-space-archaeology-${safeName || "visitor"}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
