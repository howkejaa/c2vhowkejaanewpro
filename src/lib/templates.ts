import { CompositionTemplate } from "./types";

export const COMPOSITION_TEMPLATES: CompositionTemplate[] = [
  {
    id: "code-card-explainer",
    name: "Code Card Explainer",
    category: "Edukasi Kode",
    mode: "2d",
    description: "Kartu editor kode dengan pengetikan bertahap dan sorotan baris mengikuti waktu voice.",
    code: `/* props [
  {"key":"title","label":"Judul Kartu","type":"text","value":"async function fetchUser()"},
  {"key":"accent","label":"Warna Aksen","type":"color","value":"#3B82F6"},
  {"key":"typingSpeed","label":"Kecepatan Ketik","type":"range","min":0.5,"max":2.5,"step":0.1,"value":1.1}
] */
/* config {"rasio":"9:16","resolusi":720,"fps":30,"volVoice":1,"volEfek":0.8} */
/* timeline [
  {"t":0.15,"n":"whoosh-03","v":0.7},
  {"t":1.2,"n":"ketik-01","v":0.6},
  {"t":2.4,"n":"klik-05","v":0.8}
] */
/* captions [
  {"start":0.2,"end":3.2,"text":"Gunakan async await agar alur fetch API lebih bersih"}
] */

ctx.save();

// Latar belakang solid
ctx.fillStyle = "#0F1115";
ctx.fillRect(0, 0, W, H);

// Grid tipis terukur
ctx.strokeStyle = "rgba(255,255,255,0.04)";
ctx.lineWidth = 1;
const step = Math.round(W * 0.08);
for (let x = step; x < W; x += step) {
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, H);
  ctx.stroke();
}

// Kartu editor di tengah
const cardW = W * 0.84;
const cardH = H * 0.42;
const cardX = (W - cardW) / 2;
const cardY = (H - cardH) / 2 - H * 0.03;
const r = Math.round(W * 0.03);

ctx.fillStyle = "#171A21";
ctx.beginPath();
ctx.roundRect(cardX, cardY, cardW, cardH, r);
ctx.fill();

ctx.strokeStyle = "rgba(255,255,255,0.10)";
ctx.lineWidth = 2;
ctx.stroke();

// Header jendela kode
const barH = cardH * 0.14;
ctx.fillStyle = "#1D212A";
ctx.beginPath();
ctx.roundRect(cardX, cardY, cardW, barH, [r, r, 0, 0]);
ctx.fill();

// Titik kontrol jendela
const dotY = cardY + barH / 2;
const dotR = Math.max(4, W * 0.008);
["#EF4444", "#F59E0B", "#10B981"].forEach((col, i) => {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(cardX + W * 0.045 + i * (dotR * 3.2), dotY, dotR, 0, Math.PI * 2);
  ctx.fill();
});

// Judul file di header
ctx.fillStyle = "#9CA3AF";
ctx.font = \`500 \${Math.round(W * 0.024)}px monospace\`;
ctx.textAlign = "right";
ctx.textBaseline = "middle";
ctx.fillText(String(P.title || "index.js"), cardX + cardW - W * 0.04, dotY);

// Isi baris kode dengan progres pengetikan berdasarkan t dan D
const lines = [
  "const res = await fetch('/api/user');",
  "if (!res.ok) throw new Error('Gagal');",
  "const data = await res.json();",
  "return data.profile;"
];

const progress = Math.min(1, Math.max(0, (t / Math.max(1, D * 0.72)) * Number(P.typingSpeed || 1)));
const totalChars = lines.join("").length;
let visibleChars = Math.floor(progress * totalChars);

const startY = cardY + barH + cardH * 0.14;
const lineGap = cardH * 0.17;
ctx.font = \`500 \${Math.round(W * 0.027)}px monospace\`;
ctx.textAlign = "left";

lines.forEach((line, idx) => {
  const y = startY + idx * lineGap;
  const sliceLen = Math.max(0, Math.min(line.length, visibleChars));
  visibleChars -= sliceLen;

  // Nomor baris
  ctx.fillStyle = "#4B5563";
  ctx.fillText(String(idx + 1).padStart(2, "0"), cardX + W * 0.04, y);

  // Sorotan baris aktif
  if (sliceLen > 0 && sliceLen < line.length) {
    ctx.fillStyle = "rgba(59, 130, 246, 0.14)";
    ctx.fillRect(cardX + W * 0.02, y - lineGap * 0.45, cardW - W * 0.04, lineGap * 0.9);
  }

  ctx.fillStyle = idx === 3 ? String(P.accent || "#3B82F6") : "#F3F4F6";
  ctx.fillText(line.slice(0, sliceLen), cardX + W * 0.11, y);
});

// Progress bar durasi voice di bawah kartu
const progY = cardY + cardH + H * 0.03;
const progRatio = Math.min(1, t / Math.max(0.1, D));
ctx.fillStyle = "rgba(255,255,255,0.08)";
ctx.fillRect(cardX, progY, cardW, 6);
ctx.fillStyle = String(P.accent || "#3B82F6");
ctx.fillRect(cardX, progY, cardW * progRatio, 6);

ctx.restore();`,
  },
  {
    id: "terminal-output-reveal",
    name: "Terminal Output",
    category: "CLI & Log",
    mode: "2d",
    description: "Simulasi perintah terminal dan keluaran bertahap sesuai durasi audio.",
    code: `/* props [
  {"key":"command","label":"Perintah CLI","type":"text","value":"npm run build"},
  {"key":"accent","label":"Aksen Status","type":"color","value":"#3B82F6"}
] */
/* config {"rasio":"9:16","resolusi":720,"fps":30,"volVoice":1,"volEfek":0.7} */
/* timeline [
  {"t":0.2,"n":"ketik-01","v":0.7},
  {"t":1.8,"n":"jingle-sukses-1","v":0.6}
] */

ctx.save();
ctx.fillStyle = "#101216";
ctx.fillRect(0, 0, W, H);

const boxW = W * 0.84;
const boxH = H * 0.36;
const boxX = (W - boxW) / 2;
const boxY = (H - boxH) / 2;

ctx.fillStyle = "#161920";
ctx.beginPath();
ctx.roundRect(boxX, boxY, boxW, boxH, 16);
ctx.fill();
ctx.strokeStyle = "rgba(255,255,255,0.09)";
ctx.lineWidth = 2;
ctx.stroke();

const pad = W * 0.05;
ctx.font = \`500 \${Math.round(W * 0.028)}px monospace\`;
ctx.textAlign = "left";
ctx.textBaseline = "top";

const cmd = "$ " + String(P.command || "npm run build");
const cmdRatio = Math.min(1, t / Math.max(0.4, D * 0.25));
ctx.fillStyle = "#F3F4F6";
ctx.fillText(cmd.slice(0, Math.floor(cmd.length * cmdRatio)), boxX + pad, boxY + pad);

const steps = [
  { at: 0.3, text: "> Compiling TypeScript modules..." },
  { at: 0.55, text: "> Bundling client canvas engine..." },
  { at: 0.78, text: "✓ Build completed without errors" }
];

steps.forEach((s, idx) => {
  if (t >= D * s.at) {
    ctx.fillStyle = idx === 2 ? String(P.accent || "#3B82F6") : "#9CA3AF";
    ctx.fillText(s.text, boxX + pad, boxY + pad + (idx + 1.5) * (W * 0.055));
  }
});

ctx.restore();`,
  },
];
