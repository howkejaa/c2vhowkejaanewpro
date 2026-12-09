import { CompositionTemplate } from "./types";

export const COMPOSITION_TEMPLATES: CompositionTemplate[] = [
  {
    id: "story-camera-character-2d",
    name: "Storytelling Camera & Character 2D",
    category: "Story & Cam",
    mode: "2d",
    description: "Gerak kamera pan/zoom halus, karakter 2D berekspresi, chat AI, dan kertas catatan.",
    code: `/* props [
  {"key":"heroName","label":"Nama Karakter","type":"text","value":"Rina"},
  {"key":"shirtColor","label":"Warna Baju","type":"color","value":"#3B82F6"},
  {"key":"accent","label":"Warna Aksen","type":"color","value":"#60A5FA"},
  {"key":"fotoReferensi","label":"Foto / Poster Opsional","type":"image","value":""}
] */
/* config {"mode":"2d","rasio":"9:16","resolusi":1080,"fps":30,"volVoice":1,"volEfek":0.85} */
/* timeline [
  {"t":0.2,"n":"whoosh-03","v":0.8},
  {"t":3.2,"n":"notif-01","v":0.75},
  {"t":6.5,"n":"kertas-01","v":0.75}
] */
/* captions [
  {"start":0.2,"end":3.2,"text":"Kamera 2D bergeser halus mengikuti cerita karakter di kelas."},
  {"start":3.3,"end":6.5,"text":"Jendela chat AI dan catatan kertas muncul otomatis sesuai momen."},
  {"start":6.6,"end":12.0,"text":"Atur warna karakter dan fokus kamera langsung dari kode."}
] */

const shirt = String(P.shirtColor || "#3B82F6");
const accent = String(P.accent || "#60A5FA");
const nowT = Math.max(0, t);

const panP = U.easeInOutCubic(U.clamp(nowT / 6.0));
const camX = U.lerp(W * 0.44, W * 0.56, panP);
const camY = U.lerp(H * 0.48, H * 0.42, panP);
const camZoom = 1 + Math.sin(U.clamp(nowT / 8) * Math.PI) * 0.14;

U.cam(ctx, W, H, { x: camX, y: camY, zoom: camZoom, t: nowT }, () => {
  // Wall & floor
  ctx.fillStyle = "#161B24";
  ctx.fillRect(-W * 0.25, -H * 0.25, W * 1.5, H * 0.85);
  ctx.fillStyle = "#1E2532";
  ctx.fillRect(-W * 0.25, H * 0.56, W * 1.5, H * 0.65);

  // Chalkboard
  ctx.fillStyle = "#13221C";
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(W * 0.12, H * 0.14, W * 0.62, H * 0.21, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#E2E8F0";
  ctx.font = \`700 \${Math.max(16, Math.round(W * 0.032))}px sans-serif\`;
  ctx.fillText("CATATAN KELAS & AI", W * 0.16, H * 0.21);
  ctx.fillStyle = accent;
  ctx.font = \`500 \${Math.max(13, Math.round(W * 0.024))}px monospace\`;
  ctx.fillText("U.cam + U.char + chatCard", W * 0.16, H * 0.27);

  // Character
  const isChatPhase = nowT >= 3.0 && nowT < 6.5;
  const isNotePhase = nowT >= 6.5;
  U.char(ctx, {
    x: isNotePhase ? W * 0.28 : W * 0.36,
    y: H * 0.58,
    scale: Math.max(1.1, Math.min(W, H) / 520),
    action: isChatPhase ? "talk" : isNotePhase ? "point" : "idle",
    expression: isChatPhase ? "shock" : "happy",
    headgear: "hijab",
    shirtColor: shirt,
    accentColor: accent,
    t: nowT,
  });

  if (isChatPhase) {
    const pChat = U.easeOutCubic((nowT - 3.0) / 1.4);
    U.chatCard(ctx, W * 0.44, H * 0.34, W * 0.38, H * 0.24, {
      title: "Asisten AI",
      userMsg: "Bantu rangkum materi hari ini",
      aiMsg: "Sudah dirangkum rapi poin utamanya.",
      accent,
      progress: pChat,
    });
  }

  if (isNotePhase) {
    U.noteSheet(ctx, W * 0.43, H * 0.35, W * 0.38, H * 0.25, {
      title: "Ringkasan",
      lines: ["1. Fokus di poin inti", "2. Visual tetap bersih", "3. Sinkron suara"],
      accent,
      tilt: -0.04,
    });
  }
});`,
  },
  {
    id: "action-silat-camera-2d",
    name: "Action & Silat Camera 2D",
    category: "Aksi & Rig",
    mode: "2d",
    description: "Gerak kuda-kuda rendah, tendangan/slash, efek tebasan, dan kamera shake dinamis.",
    code: `/* props [
  {"key":"fighterColor","label":"Warna Kostum","type":"color","value":"#2563EB"},
  {"key":"slashColor","label":"Warna Efek Tebasan","type":"color","value":"#FACC15"},
  {"key":"useTigerMask","label":"Topeng Harimau","type":"checkbox","value":true}
] */
/* config {"mode":"2d","rasio":"9:16","resolusi":1080,"fps":30,"volVoice":1,"volEfek":0.9} */
/* timeline [
  {"t":0.2,"n":"whoosh-03","v":0.85},
  {"t":1.5,"n":"slash-01","v":0.95},
  {"t":2.8,"n":"impact-04","v":0.9}
] */
/* captions [
  {"start":0.2,"end":1.5,"text":"Kuda-kuda rendah dan fokus kamera mendekat ke karakter."},
  {"start":1.6,"end":3.2,"text":"Serangan tebasan dan tendangan dipadukan efek getar kamera."},
  {"start":3.3,"end":10.0,"text":"Cocok untuk konten aksi, budaya, dan cerita dramatis 2D."}
] */

const suit = String(P.fighterColor || "#2563EB");
const slashCol = String(P.slashColor || "#FACC15");
const mask = Boolean(P.useTigerMask);
const nowT = Math.max(0, t);

const isStrike = nowT >= 1.45 && nowT <= 2.95;
const shakeAmt = isStrike ? Math.sin(nowT * 28) * 0.45 : 0;
const zoomAmt = isStrike ? 1.18 : 1.04;

U.cam(
  ctx,
  W,
  H,
  { x: W * 0.45, y: H * 0.5, zoom: zoomAmt, shake: shakeAmt, t: nowT },
  () => {
    ctx.fillStyle = "#121826";
    ctx.fillRect(-W * 0.2, -H * 0.2, W * 1.4, H * 0.8);

    // Traditional roof accent
    ctx.fillStyle = "#1E293B";
    ctx.beginPath();
    ctx.moveTo(W * 0.08, H * 0.24);
    ctx.quadraticCurveTo(W * 0.45, H * 0.12, W * 0.82, H * 0.24);
    ctx.lineTo(W * 0.76, H * 0.28);
    ctx.quadraticCurveTo(W * 0.45, H * 0.18, W * 0.14, H * 0.28);
    ctx.closePath();
    ctx.fill();

    // Ground
    ctx.fillStyle = "#1D2636";
    ctx.fillRect(-W * 0.2, H * 0.58, W * 1.4, H * 0.6);

    const charX = isStrike ? W * 0.48 : W * 0.36;
    const pose = nowT < 1.45 ? "stanceLow" : nowT < 2.25 ? "slash" : "kick";

    U.char(ctx, {
      x: charX,
      y: H * 0.59,
      scale: Math.max(1.25, Math.min(W, H) / 460),
      action: pose,
      expression: "fierce",
      headgear: mask ? "tigerMask" : "headband",
      shirtColor: suit,
      pantsColor: "#0F172A",
      accentColor: slashCol,
      t: nowT,
    });

    if (isStrike) {
      U.slashFx(ctx, charX + W * 0.14, H * 0.46, W * 0.34, -0.4, slashCol, 0.92);
    }
  }
);`,
  },
  {
    id: "photo-collage-story",
    name: "Photo Collage & Story (Image Prop)",
    category: "Foto & Kolase",
    mode: "2d",
    description: "Template kolase 3 slot foto unggahan user dari panel Props dengan animasi spring & zoom halus.",
    code: `/* props [
  {"key":"judul","label":"Judul Utama","type":"text","value":"FOTO DUMP 2026"},
  {"key":"subjudul","label":"Subjudul","type":"text","value":"Momen Pilihan Tahun Ini"},
  {"key":"accent","label":"Warna Aksen","type":"color","value":"#3B82F6"},
  {"key":"fotoUtama","label":"Foto Utama","type":"image","value":""},
  {"key":"fotoKiri","label":"Foto Kiri","type":"image","value":""},
  {"key":"fotoKanan","label":"Foto Kanan","type":"image","value":""}
] */
/* config {"mode":"2d","rasio":"9:16","resolusi":1080,"fps":30,"volVoice":1,"volEfek":0.8} */
/* timeline [
  {"t":0.2,"n":"whoosh-03","v":0.75},
  {"t":1.1,"n":"klik-05","v":0.7}
] */
/* captions [
  {"start":0.2,"end":5.5,"text":"Unggah foto pilihanmu lewat panel Props dan langsung tampil di video."}
] */

const judul = String(P.judul || "FOTO DUMP");
const subjudul = String(P.subjudul || "Momen Pilihan");
const accent = String(P.accent || "#3B82F6");
const nowT = Math.max(0, t);

ctx.save();
ctx.fillStyle = "#111317";
ctx.fillRect(0, 0, W, H);

const step = Math.max(28, Math.round(W * 0.06));
ctx.strokeStyle = "rgba(255, 255, 255, 0.045)";
ctx.lineWidth = 1;
for (let x = 0; x <= W; x += step) {
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, H);
  ctx.stroke();
}
for (let y = 0; y <= H; y += step) {
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(W, y);
  ctx.stroke();
}

const padX = Math.round(W * 0.07);
const titleP = U.easeOutCubic(nowT / 0.65);
const titleY = Math.round(H * 0.13) + (1 - titleP) * 20;

ctx.globalAlpha = titleP;
ctx.fillStyle = "#F9FAFB";
ctx.font = \`800 \${Math.max(26, Math.round(W * 0.058))}px sans-serif\`;
ctx.textAlign = "left";
ctx.fillText(judul, padX, titleY);

ctx.fillStyle = "#9CA3AF";
ctx.font = \`500 \${Math.max(14, Math.round(W * 0.028))}px sans-serif\`;
ctx.fillText(subjudul, padX, titleY + Math.round(W * 0.052));

ctx.fillStyle = accent;
ctx.fillRect(padX, titleY + Math.round(W * 0.072), Math.round(W * 0.2), 4);
ctx.globalAlpha = 1;

const mainP = U.spring(nowT - 0.3, 11, 5.2);
const mainW = W - padX * 2;
const mainH = Math.round(H * 0.36);
const mainX = padX;
const mainY = Math.round(H * 0.23);

ctx.save();
ctx.globalAlpha = U.clamp((nowT - 0.3) / 0.28);
ctx.translate(mainX + mainW / 2, mainY + mainH / 2 + (1 - mainP) * 24);
ctx.scale(0.95 + 0.05 * mainP, 0.95 + 0.05 * mainP);
U.drawPhoto(ctx, P.fotoUtama, -mainW / 2, -mainH / 2, mainW, mainH, {
  radius: 16,
  zoom: 1.02 + Math.sin(nowT * 0.65) * 0.02,
  placeholderLabel: "FOTO UTAMA",
});
ctx.restore();

const [pLeft, pRight] = U.stagger(nowT, 0.75, 2, 0.28, 0.6);
const subGap = 14;
const subW = (W - padX * 2 - subGap) / 2;
const subH = Math.round(H * 0.21);
const subY = mainY + mainH + subGap;

ctx.save();
ctx.globalAlpha = pLeft;
U.drawPhoto(ctx, P.fotoKiri, padX, subY + (1 - pLeft) * 18, subW, subH, {
  radius: 14,
  placeholderLabel: "FOTO KIRI",
});
ctx.restore();

ctx.save();
ctx.globalAlpha = pRight;
U.drawPhoto(ctx, P.fotoKanan, padX + subW + subGap, subY + (1 - pRight) * 18, subW, subH, {
  radius: 14,
  placeholderLabel: "FOTO KANAN",
});
ctx.restore();

ctx.restore();`,
  },
  {
    id: "c2v-viral-3d-story",
    name: "C2v KeJaa Viral 3D Story (30s)",
    category: "Viral 3D",
    mode: "3d",
    description: "Promo C2v KeJaa 30 detik dengan latar dinamis, tekstur kayu/batu/grid, dan karakter 3D beranimasi.",
    code: `/* props [
  {"key":"brandName","label":"Nama Tools","type":"text","value":"C2v KeJaa"},
  {"key":"accent","label":"Warna Aksen","type":"color","value":"#3B82F6"},
  {"key":"shirtColor","label":"Warna Baju Karakter","type":"color","value":"#2563EB"},
  {"key":"handle","label":"Creator","type":"text","value":"@howkejaa"}
] */
/* config {"mode":"3d","rasio":"9:16","resolusi":720,"fps":30,"volVoice":1,"volEfek":0.8} */
/* timeline [
  {"t":0.2,"n":"whoosh-03","v":0.75},
  {"t":7.6,"n":"klik-05","v":0.75},
  {"t":15.1,"n":"whoosh-03","v":0.75},
  {"t":22.6,"n":"jingle-sukses-1","v":0.8}
] */
/* captions [
  {"start":0.0,"end":7.5,"text":"Bab 1 dari 4: Bikin konten video dari kode kini makin hidup dengan latar dan tekstur 3D."},
  {"start":7.6,"end":15.0,"text":"Bab 2 dari 4: Karakter 3D bisa jalan, melompat, dan melambai mengikuti waktu t."},
  {"start":15.1,"end":22.5,"text":"Bab 3 dari 4: Background ikut berubah per adegan biar visual tidak monoton."},
  {"start":22.6,"end":30.0,"text":"Bab 4 dari 4: Promo C2v KeJaa buatan @howkejaa — bikin video coding makin seru."}
] */

const accent = String(P.accent || "#3B82F6");
const shirt = String(P.shirtColor || "#2563EB");
const nowT = Math.max(0, Math.min(D || 30, t));

if (nowT < 7.5) {
  U3.setBg(scene, { type: "sky", top: "#1E3A8A", bottom: "#DBEAFE", accent });
} else if (nowT < 15.0) {
  U3.setBg(scene, { type: "grid", bg: "#0F172A", line: "rgba(147,197,253,0.18)", accent });
} else if (nowT < 22.5) {
  U3.setBg(scene, { type: "sunset", top: "#1E1B4B", bottom: "#93C5FD", accent });
} else {
  U3.setBg(scene, { type: "grid", bg: "#0B1120", line: "rgba(96,165,250,0.22)", accent });
}

const stagePattern = nowT < 7.5 ? "grass" : nowT < 15.0 ? "grid" : nowT < 22.5 ? "wood" : "stone";
const stageBg = nowT < 7.5 ? "#1E3A8A" : nowT < 15.0 ? "#1E293B" : nowT < 22.5 ? "#334155" : "#1E293B";
const stage = new THREE.Mesh(
  new THREE.BoxGeometry(4.4, 0.28, 4.4),
  U3.mat({
    pattern: stagePattern,
    bg: stageBg,
    fg: "rgba(255,255,255,0.22)",
    accent,
    repeatX: 3,
    repeatY: 3,
    roughness: 0.35,
    metalness: 0.25,
  })
);
stage.position.set(0, -1.05, 0);
scene.add(stage);

const frame = new THREE.Mesh(
  new THREE.BoxGeometry(4.52, 0.05, 4.52),
  U3.mat({ color: accent, roughness: 0.25, metalness: 0.5 })
);
frame.position.set(0, -0.9, 0);
scene.add(frame);

const treeLeft = U3.addTree(-1.55, -0.88, -1.15, 0.85, accent);
const treeRight = U3.addTree(1.55, -0.88, -1.15, 0.78, "#60A5FA");
scene.add(treeLeft, treeRight);

const mockup = U3.addPhoneMockup(0, 0.28, -1.05, accent, String(P.brandName || "C2v KeJaa"));
mockup.rotation.y = Math.sin(nowT * 1.2) * 0.22;
mockup.position.y = 0.28 + Math.sin(nowT * 2.2) * 0.08;
scene.add(mockup);

const charRig = U3.createCharacter({
  shirtColor: shirt,
  pantsColor: "#1E293B",
  skinColor: "#FDBA74",
  hairColor: "#0F172A",
  accentColor: "#93C5FD",
});

if (nowT < 7.5) {
  charRig.setPose({
    t: nowT,
    action: "walk",
    x: Math.sin(nowT * 1.3) * 1.15,
    y: -0.88,
    z: 0.65,
    rotY: Math.cos(nowT * 1.3) >= 0 ? 0.35 : -0.35,
    scale: 0.92,
  });
} else if (nowT < 15.0) {
  const localT = nowT - 7.5;
  charRig.setPose({
    t: localT,
    action: localT < 4.0 ? "jump" : "talk",
    x: -0.45,
    y: -0.88,
    z: 0.75,
    rotY: 0.28,
    scale: 0.95,
  });
} else if (nowT < 22.5) {
  const localT = nowT - 15.0;
  charRig.setPose({
    t: localT,
    action: "run",
    x: Math.sin(localT * 1.8) * 1.35,
    y: -0.88,
    z: 0.65,
    rotY: Math.cos(localT * 1.8) >= 0 ? 0.45 : -0.45,
    scale: 0.92,
  });
} else {
  const localT = nowT - 22.5;
  charRig.setPose({
    t: localT,
    action: "wave",
    x: 0,
    y: -0.88,
    z: 0.8,
    rotY: Math.sin(localT * 1.5) * 0.25,
    scale: 1.0,
  });
}
scene.add(charRig.group);

const camAngle = Math.sin(nowT * 0.35) * 0.28;
camera.position.set(
  Math.sin(camAngle) * 5.6,
  1.85 + Math.cos(nowT * 0.45) * 0.18,
  Math.cos(camAngle) * 5.6
);
camera.lookAt(0, -0.15, 0);
`,
  },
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

ctx.fillStyle = "#0F1115";
ctx.fillRect(0, 0, W, H);

ctx.strokeStyle = "rgba(255,255,255,0.04)";
ctx.lineWidth = 1;
const step = Math.round(W * 0.08);
for (let x = step; x < W; x += step) {
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x, H);
  ctx.stroke();
}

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

const barH = cardH * 0.14;
ctx.fillStyle = "#1D212A";
ctx.beginPath();
ctx.roundRect(cardX, cardY, cardW, barH, [r, r, 0, 0]);
ctx.fill();

const dotY = cardY + barH / 2;
const dotR = Math.max(4, W * 0.008);
["#EF4444", "#F59E0B", "#10B981"].forEach((col, i) => {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(cardX + W * 0.045 + i * (dotR * 3.2), dotY, dotR, 0, Math.PI * 2);
  ctx.fill();
});

ctx.fillStyle = "#9CA3AF";
ctx.font = \`500 \${Math.round(W * 0.024)}px monospace\`;
ctx.textAlign = "right";
ctx.textBaseline = "middle";
ctx.fillText(String(P.title || "index.js"), cardX + cardW - W * 0.04, dotY);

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

  ctx.fillStyle = "#4B5563";
  ctx.fillText(String(idx + 1).padStart(2, "0"), cardX + W * 0.04, y);

  if (sliceLen > 0 && sliceLen < line.length) {
    ctx.fillStyle = "rgba(59, 130, 246, 0.14)";
    ctx.fillRect(cardX + W * 0.02, y - lineGap * 0.45, cardW - W * 0.04, lineGap * 0.9);
  }

  ctx.fillStyle = idx === 3 ? String(P.accent || "#3B82F6") : "#F3F4F6";
  ctx.fillText(line.slice(0, sliceLen), cardX + W * 0.11, y);
});

const progY = cardY + cardH + H * 0.03;
const progRatio = Math.min(1, t / Math.max(0.1, D));
ctx.fillStyle = "rgba(255,255,255,0.08)";
ctx.fillRect(cardX, progY, cardW, 6);
ctx.fillStyle = String(P.accent || "#3B82F6");
ctx.fillRect(cardX, progY, cardW * progRatio, 6);

ctx.restore();`,
  },
];
