import { SoundEvent } from "./types";

export interface SoundCatalogItem {
  id: string;
  label: string;
  category: string;
  autoKeywords: string[];
}

const SOUND_PREFIXES = [
  "whoosh",
  "riser",
  "klik",
  "ketik",
  "pop",
  "ledakan",
  "impact",
  "slash",
  "kertas",
  "notif",
  "laser",
  "alarm",
  "sirene",
  "tetes",
  "bubble",
  "zap",
  "fmbel",
  "glitch",
  "kick",
  "snare",
  "hat",
  "tom",
  "ding",
  "lonceng",
  "kristal",
  "sapu",
  "arpeggio",
  "jingle",
  "beep",
];

const EXTRA_CATALOG: Array<[string, string, string, string[]]> = [
  // Transisi & Ganti Scene
  ["whoosh-01", "Whoosh Halus", "Transisi & Scene", ["scene", "ganti", "transisi", "slide", "geser", "cam"]],
  ["whoosh-02", "Whoosh Lebar", "Transisi & Scene", ["scene", "wipe", "lebar", "transisi", "pan"]],
  ["whoosh-03", "Whoosh Cepat", "Transisi & Scene", ["cut", "cepat", "flash", "transisi", "zoom"]],
  ["whoosh-04", "Whoosh Udara", "Transisi & Scene", ["angin", "udara", "geser", "scene"]],
  ["whoosh-05", "Whoosh Teknis", "Transisi & Scene", ["panel", "tab", "buka", "scene"]],
  ["whoosh-06", "Whoosh Tajam", "Transisi & Scene", ["tajam", "potong", "ganti scene"]],
  ["whoosh-07", "Whoosh Gelap", "Transisi & Scene", ["gelap", "fade", "masuk"]],
  ["whoosh-08", "Whoosh Terang", "Transisi & Scene", ["terang", "keluar", "muncul"]],
  ["riser-01", "Riser Naik Halus", "Transisi & Scene", ["naik", "menanjak", "build", "siap"]],
  ["riser-02", "Riser Tegangan", "Transisi & Scene", ["tegang", "hitung mundur", "menuju", "flashback"]],
  ["riser-03", "Riser Cepat", "Transisi & Scene", ["akselerasi", "kebut", "melesat"]],
  ["riser-04", "Riser Gelombang", "Transisi & Scene", ["gelombang", "naik turun", "sweep"]],
  ["sapu-naik-sine-01", "Sweep Naik Sine 01", "Transisi & Scene", ["naik", "sweep", "muncul"]],
  ["sapu-naik-triangle-02", "Sweep Naik Triangle 02", "Transisi & Scene", ["naik", "transisi", "geser"]],
  ["sapu-turun-sine-01", "Sweep Turun Sine 01", "Transisi & Scene", ["turun", "jatuh", "tutup"]],
  ["sapu-turun-triangle-02", "Sweep Turun Triangle 02", "Transisi & Scene", ["turun", "keluar", "hilang"]],

  // Aksi, Slash, Ledakan & Impact
  ["slash-01", "Slash Tebasan 01", "Ledakan & Impact", ["slash", "tebas", "serang", "tendang", "aksi"]],
  ["slash-02", "Slash Kilat 02", "Ledakan & Impact", ["slash", "kilat", "cepat", "sabet"]],
  ["kertas-01", "Kertas Bergeser 01", "Klik & Ketik", ["kertas", "note", "catatan", "lembar", "tugas"]],
  ["notif-01", "Notif Chat AI 01", "Klik & Ketik", ["chat", "pesan", "ai", "balas", "notif"]],
  ["ledakan-01", "Ledakan Dalam", "Ledakan & Impact", ["ledakan", "boom", "meledak", "pecah"]],
  ["ledakan-02", "Ledakan Keras", "Ledakan & Impact", ["ledakan", "keras", "hantaman", "bom"]],
  ["ledakan-03", "Ledakan Sub Bass", "Ledakan & Impact", ["bass", "ledakan", "getar", "dalam"]],
  ["ledakan-04", "Ledakan Pecah", "Ledakan & Impact", ["pecah", "hancur", "ledakan"]],
  ["ledakan-05", "Ledakan Gema", "Ledakan & Impact", ["gema", "ledakan", "ruang"]],
  ["ledakan-06", "Ledakan Cepat", "Ledakan & Impact", ["cepat", "ledakan", "dentum"]],
  ["impact-01", "Impact Ringan", "Ledakan & Impact", ["hantam", "jatuh", "mendarat", "kuda"]],
  ["impact-02", "Impact Tegas", "Ledakan & Impact", ["tegas", "stop", "berhenti"]],
  ["impact-03", "Impact Metalik", "Ledakan & Impact", ["besi", "logam", "hantam"]],
  ["impact-04", "Impact Bass", "Ledakan & Impact", ["bass", "drop", "hantam", "shake"]],
  ["impact-05", "Impact Dalam", "Ledakan & Impact", ["dalam", "tumbuk", "hentak"]],
  ["impact-06", "Impact Tajam", "Ledakan & Impact", ["tajam", "potong", "hentak"]],

  // Interaksi, Klik & Ketik Kode
  ["klik-01", "Klik UI Bersih", "Klik & Ketik", ["klik", "click", "pilih", "tombol"]],
  ["klik-02", "Klik Lembut", "Klik & Ketik", ["klik", "sentuh", "tap"]],
  ["klik-03", "Klik Tegas", "Klik & Ketik", ["klik", "konfirmasi", "ok"]],
  ["klik-04", "Klik Ganda", "Klik & Ketik", ["double click", "ganda", "klik"]],
  ["klik-05", "Klik Mekanik", "Klik & Ketik", ["switch", "saklar", "mekanik", "highlight"]],
  ["klik-06", "Klik Presisi", "Klik & Ketik", ["fokus", "sorot", "klik"]],
  ["ketik-01", "Ketik Keyboard 01", "Klik & Ketik", ["ketik", "typing", "kode", "teks", "laptop"]],
  ["ketik-02", "Ketik Keyboard 02", "Klik & Ketik", ["ketik", "menulis", "baris"]],
  ["ketik-03", "Ketik Keyboard 03", "Klik & Ketik", ["ketik", "cepat", "kode"]],
  ["ketik-04", "Ketik Keyboard 04", "Klik & Ketik", ["ketik", "terminal", "perintah"]],
  ["ketik-05", "Ketik Keyboard 05", "Klik & Ketik", ["ketik", "halus", "huruf"]],
  ["ketik-06", "Ketik Keyboard 06", "Klik & Ketik", ["ketik", "mekanik", "editor"]],
  ["pop-01", "Pop Ringan", "Klik & Ketik", ["pop", "muncul", "badge", "kartu"]],
  ["pop-02", "Pop Bubble", "Klik & Ketik", ["pop", "gelembung", "muncul"]],
  ["pop-03", "Pop Cerah", "Klik & Ketik", ["pop", "angka", "nilai"]],
  ["pop-04", "Pop Lembut", "Klik & Ketik", ["pop", "halus", "item"]],

  // Sci-Fi, Laser, Glitch & Alarm
  ["laser-01", "Laser Pendek", "Sci-Fi & Glitch", ["laser", "tembak", "sinar", "scan"]],
  ["laser-02", "Laser Turun", "Sci-Fi & Glitch", ["laser", "turun", "sinyal"]],
  ["laser-03", "Laser Cepat", "Sci-Fi & Glitch", ["laser", "cepat", "pulse"]],
  ["laser-04", "Laser Tajam", "Sci-Fi & Glitch", ["laser", "tajam", "beam"]],
  ["glitch-01", "Glitch Digital", "Sci-Fi & Glitch", ["glitch", "error", "rusak", "bug"]],
  ["glitch-02", "Glitch Potong", "Sci-Fi & Glitch", ["glitch", "putus", "acak"]],
  ["glitch-03", "Glitch Statis", "Sci-Fi & Glitch", ["glitch", "noise", "sinyal"]],
  ["glitch-04", "Glitch Cepat", "Sci-Fi & Glitch", ["glitch", "cepat", "eror"]],
  ["zap-01", "Zap Listrik", "Sci-Fi & Glitch", ["listrik", "zap", "tegangan", "percik"]],
  ["zap-02", "Zap Sinyal", "Sci-Fi & Glitch", ["sinyal", "zap", "koneksi"]],
  ["alarm-01", "Alarm Peringatan", "Sci-Fi & Glitch", ["peringatan", "warning", "alarm", "waspada"]],
  ["alarm-02", "Alarm Cepat", "Sci-Fi & Glitch", ["alert", "bahaya", "alarm"]],
  ["sirene-01", "Sirene Naik Turun", "Sci-Fi & Glitch", ["sirene", "darurat", "urgent"]],

  // Lonceng, Ding, Jingle & Drum
  ["ding-kristal-e5", "Ding Kristal E5", "Bell & Jingle", ["ding", "selesai", "hasil", "poin"]],
  ["ding-lonceng-e5", "Lonceng E5", "Bell & Jingle", ["lonceng", "bell", "catatan"]],
  ["ding-ding-e5", "Ding Nada E5", "Bell & Jingle", ["ding", "clear", "bersih"]],
  ["fmbel-01", "FM Bell Halus", "Bell & Jingle", ["bell", "ringan", "notifikasi"]],
  ["fmbel-02", "FM Bell Terang", "Bell & Jingle", ["bell", "terang", "selesai"]],
  ["jingle-sukses-1", "Jingle Sukses 01", "Bell & Jingle", ["sukses", "berhasil", "done", "pass"]],
  ["jingle-sukses-2", "Jingle Sukses 02", "Bell & Jingle", ["sukses", "mantap", "valid"]],
  ["jingle-error-1", "Jingle Gagal 01", "Bell & Jingle", ["gagal", "error", "fail", "salah"]],
  ["jingle-error-2", "Jingle Gagal 02", "Bell & Jingle", ["gagal", "tolak", "batal"]],
  ["arpeggio-mayor-c", "Arpeggio Mayor C", "Bell & Jingle", ["arpeggio", "nada", "naik", "intro"]],
  ["arpeggio-mayor-g", "Arpeggio Mayor G", "Bell & Jingle", ["arpeggio", "nada", "kesimpulan"]],
  ["arpeggio-minor-a", "Arpeggio Minor A", "Bell & Jingle", ["arpeggio", "serius", "analisis"]],
  ["kick-01", "Kick Drum 01", "Drum & Gelembung", ["kick", "ketukan", "ritme", "beat"]],
  ["kick-02", "Kick Drum 02", "Drum & Gelembung", ["kick", "tekan", "hentak"]],
  ["snare-01", "Snare Tajam 01", "Drum & Gelembung", ["snare", "aksen", "ketukan"]],
  ["hat-01", "Hi-Hat Cepat 01", "Drum & Gelembung", ["hat", "hihat", "detik", "tick"]],
  ["tom-01", "Tom Drum 01", "Drum & Gelembung", ["tom", "turun", "transisi"]],
  ["tetes-01", "Tetes Air 01", "Drum & Gelembung", ["tetes", "drop", "air", "muncul"]],
  ["bubble-01", "Bubble Halus 01", "Drum & Gelembung", ["bubble", "gelembung", "ringan"]],
  ["beep-01", "Beep Pendek 01", "Drum & Gelembung", ["beep", "status", "log", "cek"]],
];

function buildFullCatalog(): SoundCatalogItem[] {
  const map = new Map<string, SoundCatalogItem>();
  for (const [id, label, category, autoKeywords] of EXTRA_CATALOG) {
    map.set(id, { id, label, category, autoKeywords });
  }

  const extraFamilies: Array<{
    prefix: string;
    labelPrefix: string;
    category: string;
    count: number;
    keywords: string[];
  }> = [
    { prefix: "whoosh", labelPrefix: "Whoosh", category: "Transisi & Scene", count: 12, keywords: ["scene", "ganti", "transisi", "geser", "slide"] },
    { prefix: "ledakan", labelPrefix: "Ledakan", category: "Ledakan & Impact", count: 10, keywords: ["ledakan", "boom", "meledak", "pecah", "hantam"] },
    { prefix: "impact", labelPrefix: "Impact", category: "Ledakan & Impact", count: 10, keywords: ["impact", "hantam", "jatuh", "hentak", "drop"] },
    { prefix: "slash", labelPrefix: "Slash", category: "Ledakan & Impact", count: 6, keywords: ["slash", "tebas", "serang", "tendang"] },
    { prefix: "klik", labelPrefix: "Klik", category: "Klik & Ketik", count: 10, keywords: ["klik", "click", "pilih", "sorot", "fokus"] },
    { prefix: "ketik", labelPrefix: "Ketik", category: "Klik & Ketik", count: 10, keywords: ["ketik", "typing", "kode", "teks", "baris"] },
    { prefix: "pop", labelPrefix: "Pop", category: "Klik & Ketik", count: 10, keywords: ["pop", "muncul", "kartu", "badge"] },
    { prefix: "laser", labelPrefix: "Laser", category: "Sci-Fi & Glitch", count: 8, keywords: ["laser", "sinar", "scan", "tembak"] },
    { prefix: "glitch", labelPrefix: "Glitch", category: "Sci-Fi & Glitch", count: 8, keywords: ["glitch", "error", "bug", "acak"] },
    { prefix: "riser", labelPrefix: "Riser", category: "Transisi & Scene", count: 8, keywords: ["riser", "naik", "tegang", "menuju"] },
    { prefix: "kick", labelPrefix: "Kick", category: "Drum & Gelembung", count: 8, keywords: ["kick", "beat", "ritme", "hentak"] },
    { prefix: "snare", labelPrefix: "Snare", category: "Drum & Gelembung", count: 8, keywords: ["snare", "aksen", "ketukan"] },
    { prefix: "hat", labelPrefix: "Hi-Hat", category: "Drum & Gelembung", count: 8, keywords: ["hat", "hihat", "tick", "detik"] },
    { prefix: "bubble", labelPrefix: "Bubble", category: "Drum & Gelembung", count: 8, keywords: ["bubble", "gelembung", "muncul"] },
    { prefix: "beep", labelPrefix: "Beep", category: "Drum & Gelembung", count: 8, keywords: ["beep", "status", "cek", "log"] },
  ];

  for (const fam of extraFamilies) {
    for (let i = 1; i <= fam.count; i++) {
      const num = String(i).padStart(2, "0");
      const id = `${fam.prefix}-${num}`;
      if (!map.has(id)) {
        map.set(id, {
          id,
          label: `${fam.labelPrefix} ${num}`,
          category: fam.category,
          autoKeywords: fam.keywords,
        });
      }
    }
  }

  return Array.from(map.values());
}

export const SOUND_CATALOG: SoundCatalogItem[] = buildFullCatalog();

function hashNum(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function playSyntheticEffect(
  audioCtx: BaseAudioContext,
  effectName: string,
  startTime: number,
  volume = 0.8
) {
  const safeVol = Math.max(0, Math.min(2, volume)) * 0.3;
  if (safeVol <= 0.001) return;

  const parts = effectName.split("-");
  const suffixNum = parseInt(parts[parts.length - 1] || "1", 10) || 1;
  const jitter = 0.85 + hashNum(suffixNum + effectName.length * 7) * 0.35;

  const masterGain = audioCtx.createGain();
  masterGain.connect(audioCtx.destination);

  if (effectName.startsWith("slash")) {
    const dur = 0.19 * jitter;
    const bufLen = Math.floor(audioCtx.sampleRate * dur);
    const noiseBuf = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const env = Math.sin((i / bufLen) * Math.PI);
      ch[i] = (hashNum(i + suffixNum * 41) * 2 - 1) * env;
    }
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 3.2;
    filter.frequency.setValueAtTime(650 * jitter, startTime);
    filter.frequency.exponentialRampToValueAtTime(2400 * jitter, startTime + dur * 0.6);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + dur);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(safeVol * 1.2, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(startTime);
    return;
  }

  if (effectName.startsWith("kertas")) {
    const dur = 0.14 * jitter;
    const bufLen = Math.floor(audioCtx.sampleRate * dur);
    const noiseBuf = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      ch[i] = (hashNum(i + suffixNum * 17) * 2 - 1) * Math.pow(1 - i / bufLen, 1.4);
    }
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuf;

    const hp = audioCtx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(safeVol * 0.7, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    src.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    src.start(startTime);
    return;
  }

  if (effectName.startsWith("notif")) {
    const notes = [659.25, 880];
    notes.forEach((freq, idx) => {
      const t0 = startTime + idx * 0.075;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * jitter, t0);
      g.gain.setValueAtTime(safeVol * 0.75, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.2);
    });
    return;
  }

  if (effectName.startsWith("ledakan")) {
    const dur = 0.58 * jitter;
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(160 * jitter, startTime);
    osc.frequency.exponentialRampToValueAtTime(28, startTime + dur);

    const oscGain = audioCtx.createGain();
    oscGain.gain.setValueAtTime(safeVol * 1.45, startTime);
    oscGain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
    osc.connect(oscGain);
    oscGain.connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.03);

    const bufLen = Math.floor(audioCtx.sampleRate * dur);
    const noiseBuf = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const env = Math.pow(1 - i / bufLen, 1.8);
      ch[i] = (hashNum(i + suffixNum * 99) * 2 - 1) * env;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = noiseBuf;
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1100 * jitter, startTime);
    filter.frequency.exponentialRampToValueAtTime(140, startTime + dur);
    const nGain = audioCtx.createGain();
    nGain.gain.setValueAtTime(safeVol * 1.1, startTime);
    nGain.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(masterGain);
    noise.start(startTime);
    return;
  }

  if (effectName.startsWith("whoosh") || effectName.startsWith("sapu-naik") || effectName.startsWith("sapu-turun")) {
    const isDown = effectName.includes("turun");
    const dur = 0.28 * jitter;
    const bufLen = Math.floor(audioCtx.sampleRate * dur);
    const noiseBuf = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const p = i / bufLen;
      const env = Math.sin(p * Math.PI);
      ch[i] = (hashNum(i + suffixNum * 31) * 2 - 1) * env;
    }
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuf;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 2.4;
    const fStart = isDown ? 950 * jitter : 220 * jitter;
    const fEnd = isDown ? 210 * jitter : 1150 * jitter;
    filter.frequency.setValueAtTime(fStart, startTime);
    filter.frequency.exponentialRampToValueAtTime(fEnd, startTime + dur);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(safeVol * 1.15, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(startTime);
    return;
  }

  if (effectName.startsWith("riser")) {
    const dur = 0.5 * jitter;
    const osc = audioCtx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160 * jitter, startTime);
    osc.frequency.exponentialRampToValueAtTime(1240 * jitter, startTime + dur);

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(300, startTime);
    filter.frequency.exponentialRampToValueAtTime(2800, startTime + dur);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(safeVol * 0.75, startTime + dur * 0.85);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
    return;
  }

  if (effectName.startsWith("laser") || effectName.startsWith("zap")) {
    const dur = 0.16 * jitter;
    const osc = audioCtx.createOscillator();
    osc.type = effectName.startsWith("zap") ? "square" : "sawtooth";
    osc.frequency.setValueAtTime(1450 * jitter, startTime);
    osc.frequency.exponentialRampToValueAtTime(160, startTime + dur);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(safeVol * 0.7, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
    return;
  }

  if (effectName.startsWith("glitch")) {
    const dur = 0.18;
    for (let i = 0; i < 4; i++) {
      const t0 = startTime + i * 0.04;
      const osc = audioCtx.createOscillator();
      osc.type = i % 2 === 0 ? "square" : "sawtooth";
      const freq = 240 + hashNum(i * 19 + suffixNum) * 1400;
      osc.frequency.setValueAtTime(freq, t0);

      const g = audioCtx.createGain();
      g.gain.setValueAtTime(safeVol * 0.55, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.035);

      osc.connect(g);
      g.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + 0.04);
    }
    return;
  }

  if (effectName.startsWith("alarm") || effectName.startsWith("sirene") || effectName.startsWith("beep")) {
    const isSiren = effectName.startsWith("sirene");
    const dur = isSiren ? 0.45 : 0.12;
    const osc = audioCtx.createOscillator();
    osc.type = "triangle";
    if (isSiren) {
      osc.frequency.setValueAtTime(520, startTime);
      osc.frequency.linearRampToValueAtTime(880, startTime + dur * 0.5);
      osc.frequency.linearRampToValueAtTime(480, startTime + dur);
    } else {
      osc.frequency.setValueAtTime(780 * jitter, startTime);
    }

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(safeVol * 0.75, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
    return;
  }

  if (
    effectName.startsWith("klik") ||
    effectName.startsWith("ketik") ||
    effectName.startsWith("pop") ||
    effectName.startsWith("tetes") ||
    effectName.startsWith("bubble")
  ) {
    const dur = 0.075 * jitter;
    const osc = audioCtx.createOscillator();
    osc.type = effectName.startsWith("ketik") ? "triangle" : "sine";
    const baseFreq =
      effectName.startsWith("pop") || effectName.startsWith("bubble")
        ? 420 * jitter
        : effectName.startsWith("ketik")
        ? 640 * jitter
        : 920 * jitter;
    osc.frequency.setValueAtTime(baseFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(150, startTime + dur);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(safeVol * 0.85, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.015);
    return;
  }

  if (effectName.startsWith("impact") || effectName.startsWith("kick") || effectName.startsWith("tom")) {
    const dur = 0.28 * jitter;
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(145 * jitter, startTime);
    osc.frequency.exponentialRampToValueAtTime(38, startTime + dur);

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(safeVol * 1.15, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(startTime);
    osc.stop(startTime + dur + 0.02);
    return;
  }

  if (effectName.startsWith("snare") || effectName.startsWith("hat")) {
    const dur = effectName.startsWith("hat") ? 0.06 : 0.16;
    const bufLen = Math.floor(audioCtx.sampleRate * dur);
    const noiseBuf = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      ch[i] = (hashNum(i + suffixNum * 53) * 2 - 1) * (1 - i / bufLen);
    }
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuf;
    const hp = audioCtx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = effectName.startsWith("hat") ? 4500 : 1200;

    const g = audioCtx.createGain();
    g.gain.setValueAtTime(safeVol * 0.7, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    src.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    src.start(startTime);
    return;
  }

  if (effectName.startsWith("jingle") || effectName.startsWith("arpeggio")) {
    const isError = effectName.includes("error");
    const notes = isError ? [392.0, 311.13, 261.63] : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const noteStart = startTime + idx * 0.085;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq * jitter, noteStart);
      g.gain.setValueAtTime(safeVol * 0.8, noteStart);
      g.gain.exponentialRampToValueAtTime(0.001, noteStart + 0.24);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(noteStart);
      osc.stop(noteStart + 0.25);
    });
    return;
  }

  const dur = 0.4 * jitter;
  const osc = audioCtx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(659.25 * jitter, startTime);
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(safeVol * 0.85, startTime);
  g.gain.exponentialRampToValueAtTime(0.001, startTime + dur);
  osc.connect(g);
  g.connect(masterGain);
  osc.start(startTime);
  osc.stop(startTime + dur + 0.02);
}

export function generateAutoSoundEvents(
  code: string,
  durationSec: number,
  captions: Array<{ start: number; end: number; text: string }> = []
): SoundEvent[] {
  if (durationSec <= 0) return [];

  const events: SoundEvent[] = [];
  const lines = code.split(/\r?\n/);
  const maxT = Math.max(0.2, durationSec - 0.15);

  const ruleMatchers: Array<{
    pattern: RegExp;
    effect: string;
    volume: number;
  }> = [
    { pattern: /\b(slash|tebas|serang|tendang|aksi)\b/i, effect: "slash-01", volume: 0.88 },
    { pattern: /\b(kertas|note|catatan|lembar|tugas)\b/i, effect: "kertas-01", volume: 0.65 },
    { pattern: /\b(chat|pesan|ai|balas|notif)\b/i, effect: "notif-01", volume: 0.72 },
    { pattern: /\b(ledakan|explode|explosion|boom|meledak|pecah|hancur|blast|shake|getar)\b/i, effect: "ledakan-02", volume: 0.95 },
    { pattern: /\b(scene|ganti_scene|ganti scene|nextScene|changeScene|transisi|transition|wipe|slide|cam)\b/i, effect: "whoosh-03", volume: 0.8 },
    { pattern: /\b(riser|naik|buildUp|zoomIn|perbesar|masuk)\b/i, effect: "riser-01", volume: 0.72 },
    { pattern: /\b(laser|beam|scan|sinar|tembak)\b/i, effect: "laser-01", volume: 0.72 },
    { pattern: /\b(glitch|error|gagal|bug|korup|acak)\b/i, effect: "glitch-01", volume: 0.75 },
    { pattern: /\b(sukses|success|berhasil|selesai|done|complete|check|centang)\b/i, effect: "jingle-sukses-1", volume: 0.75 },
    { pattern: /\b(impact|drop|hantam|jatuh|mendarat|stop|henti)\b/i, effect: "impact-04", volume: 0.85 },
    { pattern: /\b(ketik|typing|typewriter|chars|slice|huruf|baris)\b/i, effect: "ketik-01", volume: 0.55 },
    { pattern: /\b(klik|click|select|sorot|highlight|focus|tombol|button)\b/i, effect: "klik-05", volume: 0.65 },
    { pattern: /\b(pop|badge|muncul|card|kartu|toast)\b/i, effect: "pop-01", volume: 0.65 },
  ];

  if (durationSec > 1.2) {
    events.push({ t: 0.12, n: "whoosh-01", v: 0.65 });
  }

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("/*") || trimmed.startsWith("*")) return;

    const ratioPos = lines.length > 1 ? idx / (lines.length - 1) : 0.2;
    const rawTime = 0.25 + ratioPos * Math.max(0.5, durationSec - 0.8);
    const t = Number(Math.min(maxT, Math.max(0.05, rawTime)).toFixed(2));

    for (const rule of ruleMatchers) {
      if (rule.pattern.test(trimmed)) {
        events.push({ t, n: rule.effect, v: rule.volume });
        break;
      }
    }
  });

  for (const cap of captions) {
    if (typeof cap.start === "number" && cap.start > 0.3 && cap.start < maxT) {
      events.push({
        t: Number(Math.max(0.05, cap.start - 0.08).toFixed(2)),
        n: "whoosh-02",
        v: 0.6,
      });
    }
  }

  events.sort((a, b) => a.t - b.t);
  const deduped: SoundEvent[] = [];
  for (const ev of events) {
    const last = deduped[deduped.length - 1];
    if (!last || ev.t - last.t >= 0.22) {
      deduped.push(ev);
    }
  }

  return deduped.slice(0, 28);
}

export function mergeSoundEvents(
  manualEvents: SoundEvent[],
  autoEvents: SoundEvent[],
  autoEnabled: boolean
): SoundEvent[] {
  const combined: SoundEvent[] = [...manualEvents];
  if (autoEnabled) {
    for (const autoEv of autoEvents) {
      const collides = combined.some((m) => Math.abs(m.t - autoEv.t) < 0.2);
      if (!collides) {
        combined.push(autoEv);
      }
    }
  }
  return combined.sort((a, b) => a.t - b.t);
}

export async function renderTimelineEffectsBuffer(
  events: SoundEvent[],
  durationSec: number,
  masterEffectVolume: number
): Promise<AudioBuffer | null> {
  if (!events.length || durationSec <= 0 || masterEffectVolume <= 0) return null;

  const sampleRate = 44100;
  const totalFrames = Math.max(1, Math.ceil(durationSec * sampleRate));
  const offline = new OfflineAudioContext(2, totalFrames, sampleRate);

  for (const ev of events) {
    if (
      typeof ev.t === "number" &&
      ev.t >= 0 &&
      ev.t < durationSec &&
      SOUND_PREFIXES.some((p) => ev.n.startsWith(p))
    ) {
      const vol = (ev.v ?? 1) * masterEffectVolume;
      playSyntheticEffect(offline, ev.n, ev.t, vol);
    }
  }

  return await offline.startRendering();
}
