"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Upload,
  Video,
  Code2,
  SlidersHorizontal,
  FolderArchive,
  AlertTriangle,
  Download,
  Camera,
  Volume2,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  AspectRatio,
  EngineMode,
  FpsOption,
  ResolutionOption,
  SavedDraft,
} from "@/lib/types";
import { buildDefaultPropValues, parseCompositionBlocks } from "@/lib/parser";
import { COMPOSITION_TEMPLATES } from "@/lib/templates";
import {
  compile3DComposition,
  compileUserComposition,
  createThreeStage,
  EXTRA_MODE_PRESETS,
  getCanvasDimensions,
  PERMANENT_WATERMARK_TEXT,
  renderFrameToCanvas,
  RuntimePropsMap,
  ThreeStageRuntime,
} from "@/lib/canvasRenderer";
import {
  generateAutoSoundEvents,
  mergeSoundEvents,
  playSyntheticEffect,
  renderTimelineEffectsBuffer,
  SOUND_CATALOG,
} from "@/lib/soundEngine";

type ActiveTab = "code" | "voice" | "render" | "saved";

const STORAGE_DRAFT_KEY = "c2v_kejaa_active_draft_v1";
const STORAGE_SAVED_KEY = "c2v_kejaa_saved_list_v1";

interface UploadedImageAsset {
  img: HTMLImageElement;
  url: string;
  name: string;
  width: number;
  height: number;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0.0s";
  return `${sec.toFixed(1)}s`;
}

export default function StudioApp() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("code");
  const [code, setCode] = useState<string>(COMPOSITION_TEMPLATES[0].code);
  const [ratio, setRatio] = useState<AspectRatio>("9:16");
  const [resolution, setResolution] = useState<ResolutionOption>(720);
  const [fps, setFps] = useState<FpsOption>(30);
  const [useConfigFromCode, setUseConfigFromCode] = useState<boolean>(true);
  const [showSafeZone, setShowSafeZone] = useState<boolean>(true);
  const [engineMode, setEngineMode] = useState<EngineMode>("2d");
  const [previewDuration, setPreviewDuration] = useState<number>(30);

  // Voice state (wajib sebelum render)
  const [voiceFile, setVoiceFile] = useState<File | null>(null);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voiceDuration, setVoiceDuration] = useState<number>(0);
  const [voiceVolume, setVoiceVolume] = useState<number>(1);
  const [effectVolume, setEffectVolume] = useState<number>(0.8);
  const [autoEffectsEnabled, setAutoEffectsEnabled] = useState<boolean>(true);
  const [selectedFxCategory, setSelectedFxCategory] = useState<string>("Semua");

  // Playback state
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Prop values override & uploaded image cache
  const [propValues, setPropValues] = useState<Record<string, string | number | boolean>>({});
  const [uploadedImages, setUploadedImages] = useState<Record<string, UploadedImageAsset>>({});

  // Render state
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [renderProgress, setRenderProgress] = useState<number>(0);
  const [renderWarning, setRenderWarning] = useState<string | null>(null);
  const [renderedVideoUrl, setRenderedVideoUrl] = useState<string | null>(null);
  const [renderedMimeType, setRenderedMimeType] = useState<string>("video/webm");
  const [renderedSizeMb, setRenderedSizeMb] = useState<number>(0);

  // Saved compositions
  const [savedDrafts, setSavedDrafts] = useState<SavedDraft[]>([]);
  const [draftTitle, setDraftTitle] = useState<string>("Episode Kode 01");
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const triggeredEventsRef = useRef<Set<number>>(new Set());
  const abortRenderRef = useRef<boolean>(false);
  const threeStageRef = useRef<ThreeStageRuntime | null>(null);

  // Parse blocks from JS code
  const parsed = useMemo(() => parseCompositionBlocks(code), [code]);

  // Compile JS function (2D & 3D)
  const compiled = useMemo(() => compileUserComposition(code), [code]);
  const compiled3d = useMemo(() => compile3DComposition(code), [code]);

  const allTemplates = useMemo(
    () => [...COMPOSITION_TEMPLATES, ...EXTRA_MODE_PRESETS],
    []
  );

  // Sync default prop values when schema changes
  useEffect(() => {
    setPropValues((prev) => {
      const defaults = buildDefaultPropValues(parsed.propsSchema);
      const next: Record<string, string | number | boolean> = { ...defaults };
      for (const key of Object.keys(defaults)) {
        if (key in prev && typeof prev[key] === typeof defaults[key]) {
          next[key] = prev[key];
        }
      }
      return next;
    });
  }, [parsed.propsSchema]);

  // Merge scalar props with decoded image elements for runtime P
  const runtimeProps = useMemo<RuntimePropsMap>(() => {
    const merged: RuntimePropsMap = { ...propValues };
    for (const item of parsed.propsSchema) {
      if (item.type === "image") {
        const asset = uploadedImages[item.key];
        merged[item.key] = asset ? asset.img : null;
        merged[`${item.key}Meta`] = asset
          ? { name: asset.name, width: asset.width, height: asset.height }
          : null;
      }
    }
    return merged;
  }, [propValues, parsed.propsSchema, uploadedImages]);

  const handleImagePropUpload = useCallback(
    async (key: string, e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.src = objectUrl;

      const loadedOk = await new Promise<boolean>((resolve) => {
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
      });

      if (!loadedOk) {
        URL.revokeObjectURL(objectUrl);
        setStatusNotice("File gambar gagal dimuat. Gunakan PNG, JPG, atau WEBP.");
        return;
      }

      if (typeof img.decode === "function") {
        try {
          await img.decode();
        } catch {
          // Ignore decode fallback
        }
      }

      setUploadedImages((prev) => {
        if (prev[key]?.url) {
          URL.revokeObjectURL(prev[key].url);
        }
        return {
          ...prev,
          [key]: {
            img,
            url: objectUrl,
            name: file.name,
            width: img.naturalWidth || img.width,
            height: img.naturalHeight || img.height,
          },
        };
      });
      setPropValues((prev) => ({ ...prev, [key]: file.name }));
      setStatusNotice(`Foto "${file.name}" siap dipakai di komposisi.`);
    },
    []
  );

  const handleImagePropClear = useCallback((key: string) => {
    setUploadedImages((prev) => {
      const existing = prev[key];
      if (existing?.url) {
        URL.revokeObjectURL(existing.url);
      }
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setPropValues((prev) => ({ ...prev, [key]: "" }));
  }, []);

  // Apply /* config {...} */ if enabled
  useEffect(() => {
    if (!useConfigFromCode) return;
    const cfg = parsed.configBlock;
    if (cfg.rasio && ["9:16", "16:9", "1:1", "4:5"].includes(cfg.rasio)) {
      setRatio(cfg.rasio);
    }
    if (cfg.resolusi && [480, 720, 1080].includes(cfg.resolusi)) {
      setResolution(cfg.resolusi);
    }
    if (cfg.fps && [24, 30, 60].includes(cfg.fps)) {
      setFps(cfg.fps);
    }
    if (typeof cfg.volVoice === "number") {
      setVoiceVolume(Math.max(0, Math.min(2, cfg.volVoice)));
    }
    if (typeof cfg.volEfek === "number") {
      setEffectVolume(Math.max(0, Math.min(2, cfg.volEfek)));
    }
    if (cfg.mode === "2d" || cfg.mode === "3d") {
      setEngineMode(cfg.mode);
    }
  }, [parsed.configBlock, useConfigFromCode]);

  // Load saved drafts & autosave from localStorage
  useEffect(() => {
    try {
      const rawDraft = localStorage.getItem(STORAGE_DRAFT_KEY);
      if (rawDraft) {
        const d = JSON.parse(rawDraft) as { code?: string; ratio?: AspectRatio };
        if (d.code) setCode(d.code);
        if (d.ratio) setRatio(d.ratio);
      }
      const rawList = localStorage.getItem(STORAGE_SAVED_KEY);
      if (rawList) {
        setSavedDrafts(JSON.parse(rawList) as SavedDraft[]);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify({ code, ratio }));
    } catch {
      // Ignore storage errors
    }
  }, [code, ratio]);

  const effectiveDuration = voiceDuration > 0 ? voiceDuration : previewDuration;
  const autoSoundEvents = useMemo(
    () => generateAutoSoundEvents(code, effectiveDuration, parsed.captions),
    [code, effectiveDuration, parsed.captions]
  );
  const activeTimelineEvents = useMemo(
    () => mergeSoundEvents(parsed.timelineEvents, autoSoundEvents, autoEffectsEnabled),
    [parsed.timelineEvents, autoSoundEvents, autoEffectsEnabled]
  );
  const dimensions = useMemo(
    () => getCanvasDimensions(ratio, resolution),
    [ratio, resolution]
  );

  useEffect(() => {
    if (engineMode !== "3d") {
      if (threeStageRef.current) {
        threeStageRef.current.dispose();
        threeStageRef.current = null;
      }
      return;
    }
    if (!threeStageRef.current) {
      threeStageRef.current = createThreeStage(dimensions.width, dimensions.height);
    }
    return () => {
      if (threeStageRef.current) {
        threeStageRef.current.dispose();
        threeStageRef.current = null;
      }
    };
  }, [engineMode, dimensions.width, dimensions.height]);

  const drawPreview = useCallback(
    (timeSec: number, hideGuides = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (canvas.width !== dimensions.width || canvas.height !== dimensions.height) {
        canvas.width = dimensions.width;
        canvas.height = dimensions.height;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const activeError = engineMode === "3d" ? compiled3d.error : compiled.error;
      renderFrameToCanvas({
        ctx,
        fn: compiled.fn,
        fn3d: compiled3d.fn,
        threeStage: threeStageRef.current,
        mode: engineMode,
        t: timeSec,
        W: dimensions.width,
        H: dimensions.height,
        D: effectiveDuration,
        P: runtimeProps,
        captions: parsed.captions,
        ratio,
        showSafeZone: hideGuides ? false : showSafeZone,
        runtimeError: activeError,
      });
    },
    [
      dimensions,
      compiled,
      compiled3d,
      engineMode,
      effectiveDuration,
      runtimeProps,
      parsed.captions,
      ratio,
      showSafeZone,
    ]
  );

  useEffect(() => {
    if (!isRendering) {
      drawPreview(currentTime, false);
    }
  }, [currentTime, drawPreview, isRendering]);

  const handleVoiceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    const objectUrl = URL.createObjectURL(file);

    const probe = new Audio();
    probe.preload = "metadata";
    probe.src = objectUrl;
    probe.onloadedmetadata = () => {
      const dur = Number.isFinite(probe.duration) && probe.duration > 0 ? probe.duration : 5;
      setVoiceFile(file);
      setVoiceUrl(objectUrl);
      setVoiceDuration(dur);
      setCurrentTime(0);
      setIsPlaying(false);
      setStatusNotice(`Voice dimuat (${dur.toFixed(1)} detik). Durasi video disinkronkan.`);
    };
    probe.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setStatusNotice("File audio tidak dapat dibaca. Gunakan MP3, WAV, atau M4A.");
    };
  };

  useEffect(() => {
    if (!isPlaying || isRendering) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      lastTickRef.current = null;
      if (voiceAudioRef.current) voiceAudioRef.current.pause();
      return;
    }

    const previewAudioCtx =
      typeof window !== "undefined" ? new AudioContext() : null;

    if (voiceAudioRef.current && voiceUrl) {
      voiceAudioRef.current.currentTime = currentTime;
      voiceAudioRef.current.volume = Math.min(1, voiceVolume);
      void voiceAudioRef.current.play().catch(() => {});
    }

    const step = (now: number) => {
      if (lastTickRef.current === null) lastTickRef.current = now;
      const dt = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;

      setCurrentTime((prev) => {
        const next =
          voiceAudioRef.current && voiceUrl && !voiceAudioRef.current.paused
            ? voiceAudioRef.current.currentTime
            : prev + dt;

        if (previewAudioCtx && effectVolume > 0) {
          activeTimelineEvents.forEach((ev, idx) => {
            if (
              !triggeredEventsRef.current.has(idx) &&
              next >= ev.t &&
              next - ev.t < 0.15
            ) {
              triggeredEventsRef.current.add(idx);
              playSyntheticEffect(
                previewAudioCtx,
                ev.n,
                previewAudioCtx.currentTime,
                (ev.v ?? 1) * effectVolume
              );
            }
          });
        }

        if (next >= effectiveDuration) {
          setIsPlaying(false);
          triggeredEventsRef.current.clear();
          return 0;
        }
        return next;
      });

      animFrameRef.current = requestAnimationFrame(step);
    };

    animFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (previewAudioCtx) void previewAudioCtx.close().catch(() => {});
    };
  }, [
    isPlaying,
    isRendering,
    voiceUrl,
    voiceVolume,
    effectVolume,
    activeTimelineEvents,
    effectiveDuration,
  ]);

  useEffect(() => {
    if (!isRendering) return;

    const handleVisibility = () => {
      if (document.hidden) {
        setRenderWarning(
          "Tab berpindah atau layar redup terdeteksi. Tetap buka halaman ini agar frame tidak terputus."
        );
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [isRendering]);

  // Client-side render engine synced to uploaded voice (fixed duration & flush for gallery/WA)
  const handleStartClientRender = async () => {
    if (!voiceFile || !voiceUrl || voiceDuration <= 0) {
      setActiveTab("voice");
      setStatusNotice("Tambahkan file voice terlebih dahulu sebelum memulai render.");
      return;
    }

    const hasSyntaxError =
      engineMode === "3d"
        ? Boolean(compiled3d.error || !compiled3d.fn)
        : Boolean(compiled.error || !compiled.fn);
    if (hasSyntaxError) {
      setActiveTab("code");
      setStatusNotice("Perbaiki error sintaks JavaScript terlebih dahulu.");
      return;
    }

    setIsPlaying(false);
    setIsRendering(true);
    setRenderProgress(0);
    setRenderWarning(null);
    abortRenderRef.current = false;

    if (renderedVideoUrl) {
      URL.revokeObjectURL(renderedVideoUrl);
      setRenderedVideoUrl(null);
    }

    let wakeLock: WakeLockSentinel | null = null;
    try {
      if ("wakeLock" in navigator) {
        wakeLock = await navigator.wakeLock.request("screen");
      }
    } catch {
      // Ignore if device blocks wakeLock
    }

    try {
      const renderCanvas = document.createElement("canvas");
      renderCanvas.width = dimensions.width;
      renderCanvas.height = dimensions.height;
      const rCtx = renderCanvas.getContext("2d");
      if (!rCtx) throw new Error("Canvas context gagal dibuat.");

      const mixCtx = new AudioContext();
      if (mixCtx.state === "suspended") {
        await mixCtx.resume();
      }

      const voiceArrayBuf = await voiceFile.arrayBuffer();
      const decodedVoice = await mixCtx.decodeAudioData(voiceArrayBuf);
      const targetDuration = Math.max(
        0.5,
        Number.isFinite(decodedVoice.duration) && decodedVoice.duration > 0
          ? decodedVoice.duration
          : voiceDuration
      );

      const effectsBuffer = await renderTimelineEffectsBuffer(
        activeTimelineEvents,
        targetDuration,
        effectVolume
      );

      const dest = mixCtx.createMediaStreamDestination();

      const voiceSource = mixCtx.createBufferSource();
      voiceSource.buffer = decodedVoice;
      const voiceGain = mixCtx.createGain();
      voiceGain.gain.value = voiceVolume;
      voiceSource.connect(voiceGain);
      voiceGain.connect(dest);

      let fxSource: AudioBufferSourceNode | null = null;
      if (effectsBuffer) {
        fxSource = mixCtx.createBufferSource();
        fxSource.buffer = effectsBuffer;
        fxSource.connect(dest);
      }

      const canvasStream = renderCanvas.captureStream(fps);
      const videoTrack = canvasStream.getVideoTracks()[0];
      if (videoTrack && "requestFrame" in videoTrack) {
        // Ensure initial frame is present before starting recorder
      }

      const combinedStream = new MediaStream([
        ...canvasStream.getVideoTracks(),
        ...dest.stream.getAudioTracks(),
      ]);

      const preferredTypes = [
        "video/mp4;codecs=avc1,mp4a.40.2",
        "video/mp4",
        "video/webm;codecs=vp9,opus",
        "video/webm;codecs=vp8,opus",
        "video/webm",
      ];
      const chosenMime =
        preferredTypes.find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm";
      setRenderedMimeType(chosenMime);

      const recorder = new MediaRecorder(combinedStream, {
        mimeType: chosenMime,
        videoBitsPerSecond: resolution === 1080 ? 8_000_000 : 4_500_000,
      });

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const recordingDone = new Promise<Blob>((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: chosenMime }));
        };
      });

      // Draw t = 0 frame first so first frame timestamp is valid
      renderFrameToCanvas({
        ctx: rCtx,
        fn: compiled.fn,
        fn3d: compiled3d.fn,
        threeStage: threeStageRef.current,
        mode: engineMode,
        t: 0,
        W: dimensions.width,
        H: dimensions.height,
        D: targetDuration,
        P: runtimeProps,
        captions: parsed.captions,
        ratio,
        showSafeZone: false,
        runtimeError: null,
      });

      recorder.start(300);
      const audioStart = mixCtx.currentTime + 0.08;
      voiceSource.start(audioStart);
      if (fxSource) fxSource.start(audioStart);

      const renderStartPerf = performance.now();
      const frameStepMs = 1000 / fps;

      while (!abortRenderRef.current) {
        const elapsedSec = (performance.now() - renderStartPerf) / 1000;
        if (elapsedSec >= targetDuration) {
          break;
        }

        renderFrameToCanvas({
          ctx: rCtx,
          fn: compiled.fn,
          fn3d: compiled3d.fn,
          threeStage: threeStageRef.current,
          mode: engineMode,
          t: Math.min(targetDuration, elapsedSec),
          W: dimensions.width,
          H: dimensions.height,
          D: targetDuration,
          P: runtimeProps,
          captions: parsed.captions,
          ratio,
          showSafeZone: false,
          runtimeError: null,
        });

        setRenderProgress(Math.min(99, Math.round((elapsedSec / targetDuration) * 100)));

        const afterDrawMs = performance.now() - renderStartPerf;
        const nextFrameTargetMs = (Math.floor(afterDrawMs / frameStepMs) + 1) * frameStepMs;
        const waitMs = Math.max(8, Math.min(120, nextFrameTargetMs - afterDrawMs));
        await new Promise((r) => setTimeout(r, waitMs));
      }

      // Draw final frame at exact targetDuration & allow tail flush
      renderFrameToCanvas({
        ctx: rCtx,
        fn: compiled.fn,
        fn3d: compiled3d.fn,
        threeStage: threeStageRef.current,
        mode: engineMode,
        t: targetDuration,
        W: dimensions.width,
        H: dimensions.height,
        D: targetDuration,
        P: runtimeProps,
        captions: parsed.captions,
        ratio,
        showSafeZone: false,
        runtimeError: null,
      });

      await new Promise((r) => setTimeout(r, 350));

      try {
        voiceSource.stop();
        if (fxSource) fxSource.stop();
      } catch {
        // Already stopped
      }

      if (recorder.state !== "inactive") {
        try {
          recorder.requestData();
        } catch {
          // Ignore requestData unsupported
        }
        await new Promise((r) => setTimeout(r, 150));
        recorder.stop();
      }

      const blob = await recordingDone;
      await mixCtx.close().catch(() => {});

      if (!abortRenderRef.current) {
        const outUrl = URL.createObjectURL(blob);
        setRenderedVideoUrl(outUrl);
        setRenderedSizeMb(Number((blob.size / (1024 * 1024)).toFixed(2)));
        setRenderProgress(100);
        setActiveTab("saved");
        setStatusNotice(
          `Render selesai (${targetDuration.toFixed(1)}s). Video siap diputar dan diunduh.`
        );
      } else {
        setStatusNotice("Proses render dibatalkan.");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal melakukan render di browser.";
      setRenderWarning(msg);
    } finally {
      if (wakeLock) {
        void wakeLock.release().catch(() => {});
      }
      setIsRendering(false);
    }
  };

  const handleSaveComposition = () => {
    const item: SavedDraft = {
      id: `${Date.now()}`,
      name: draftTitle.trim() || "Komposisi Tanpa Nama",
      updatedAt: new Date().toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }),
      code,
      ratio,
      resolution,
      fps,
    };
    const updated = [item, ...savedDrafts].slice(0, 20);
    setSavedDrafts(updated);
    localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(updated));
    setStatusNotice(`Komposisi "${item.name}" tersimpan di browser.`);
  };

  const handleSnapshotPng = () => {
    drawPreview(currentTime, true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `c2v-kejaa-frame-${currentTime.toFixed(1)}s.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    drawPreview(currentTime, false);
  };

  const insertTimelineSnippet = (effectId: string) => {
    const tVal = Number(currentTime.toFixed(2));
    const snippet = `
// Tambah ke blok /* timeline [...] */:
// {"t":${tVal},"n":"${effectId}","v":0.8}`;
    setCode((prev) => `${prev}${snippet}`);
    setStatusNotice(`Snippet ${effectId} pada ${tVal}s ditambahkan ke bawah kode.`);
  };

  const totalFrames = Math.ceil(effectiveDuration * fps);
  const fileExtension = renderedMimeType.includes("mp4") ? "mp4" : "webm";

  return (
    <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col pb-24">
      {voiceUrl && <audio ref={voiceAudioRef} src={voiceUrl} preload="auto" />}

      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.08] bg-[#111214]/95 px-4 backdrop-blur md:px-8">
        <div className="flex items-baseline gap-3">
          <span className="font-serif text-2xl font-normal tracking-tight text-[#F3F4F6]">
            C2v KeJaa
          </span>
          <span className="hidden text-xs text-[#9CA3AF] sm:inline">
            JavaScript to Video Studio
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-white/[0.08] bg-[#17181B] p-1">
            {(["9:16", "16:9", "1:1", "4:5"] as AspectRatio[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRatio(r)}
                disabled={isRendering}
                className={`rounded-md px-2.5 py-1 font-mono text-xs tabular-nums transition-colors ${
                  ratio === r
                    ? "bg-[#3B82F6] text-white"
                    : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSnapshotPng}
            title="Simpan frame PNG"
            className="flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#17181B] px-3 text-xs font-medium text-[#D1D5DB] transition-colors hover:bg-[#1E2025] hover:text-white"
          >
            <Camera className="h-4 w-4 stroke-[1.5] text-[#9CA3AF]" />
            <span className="hidden sm:inline">Snapshot</span>
          </button>
        </div>
      </header>

      {statusNotice && (
        <div className="mx-4 mt-4 flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#17181B] px-4 py-2.5 text-xs text-[#D1D5DB] md:mx-8">
          <span>{statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="ml-4 font-mono text-[#9CA3AF] hover:text-white"
          >
            Tutup
          </button>
        </div>
      )}

      <main className="grid flex-1 grid-cols-1 gap-6 p-4 md:p-8 lg:grid-cols-12">
        <section className="flex flex-col gap-4 lg:col-span-5">
          <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#17181B] p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                <span className="font-mono tabular-nums text-[#F3F4F6]">
                  {dimensions.width}×{dimensions.height}
                </span>
                <span>•</span>
                <span className="font-mono tabular-nums">{fps} FPS</span>
                <span>•</span>
                <span className="font-mono tabular-nums text-[#3B82F6]">
                  {formatSeconds(effectiveDuration)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowSafeZone((v) => !v)}
                className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                  showSafeZone
                    ? "border-[#3B82F6]/40 bg-[#3B82F6]/15 text-[#93C5FD]"
                    : "border-white/[0.08] bg-[#1E2025] text-[#9CA3AF]"
                }`}
              >
                Safe zone
              </button>
            </div>

            <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-xl border border-white/[0.06] bg-[#0B0C0E] p-3">
              <canvas
                ref={canvasRef}
                className="max-h-[460px] w-auto max-w-full rounded-lg object-contain"
              />
            </div>

            <div className="mt-4 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={isRendering}
                  onClick={() => {
                    if (!isPlaying) triggeredEventsRef.current.clear();
                    setIsPlaying((p) => !p);
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#3B82F6] text-white transition-colors hover:bg-[#2563EB] disabled:opacity-50"
                  aria-label={isPlaying ? "Jeda preview" : "Putar preview"}
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4 stroke-[1.75]" />
                  ) : (
                    <Play className="h-4 w-4 stroke-[1.75]" />
                  )}
                </button>

                <button
                  type="button"
                  disabled={isRendering}
                  onClick={() => {
                    setIsPlaying(false);
                    triggeredEventsRef.current.clear();
                    setCurrentTime(0);
                    if (voiceAudioRef.current) voiceAudioRef.current.currentTime = 0;
                  }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1E2025] text-[#D1D5DB] transition-colors hover:text-white disabled:opacity-50"
                  aria-label="Reset waktu ke awal"
                >
                  <RotateCcw className="h-4 w-4 stroke-[1.5]" />
                </button>

                <input
                  type="range"
                  min={0}
                  max={effectiveDuration}
                  step={0.05}
                  disabled={isRendering}
                  value={Math.min(currentTime, effectiveDuration)}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setCurrentTime(val);
                    if (voiceAudioRef.current) voiceAudioRef.current.currentTime = val;
                  }}
                  className="h-1.5 w-full cursor-pointer accent-[#3B82F6]"
                />

                <span className="w-24 shrink-0 text-right font-mono text-xs tabular-nums text-[#9CA3AF]">
                  {formatSeconds(currentTime)} / {formatSeconds(effectiveDuration)}
                </span>
              </div>

              {!voiceFile ? (
                <div className="flex items-center justify-between rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0 stroke-[1.5] text-amber-400" />
                    <span>Wajib tambah file voice dulu sebelum render video</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("voice")}
                    className="ml-2 shrink-0 rounded-md bg-amber-400/20 px-2.5 py-1 font-medium text-amber-100 hover:bg-amber-400/30"
                  >
                    Add Voice
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
                  <div className="flex items-center gap-2 truncate">
                    <CheckCircle2 className="h-4 w-4 shrink-0 stroke-[1.5] text-emerald-400" />
                    <span className="truncate">
                      Voice aktif: {voiceFile.name} ({voiceDuration.toFixed(1)}s)
                    </span>
                  </div>
                  <span className="ml-2 shrink-0 font-mono text-[11px] text-emerald-300">
                    Siap Render
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#17181B] p-4 text-xs text-[#9CA3AF]">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5] text-[#3B82F6]" />
              <div className="space-y-1">
                <p className="font-medium text-[#F3F4F6]">
                  Render berjalan di perangkat kamu
                </p>
                <p className="leading-relaxed">
                  Jaga layar tetap hidup dan jangan keluar atau pindah tab selama proses
                  render berlangsung agar frame dan suara tetap sinkron. Watermark{" "}
                  <span className="font-mono text-[#D1D5DB]">
                    {PERMANENT_WATERMARK_TEXT}
                  </span>{" "}
                  otomatis terpasang di tengah bawah video.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-col lg:col-span-7">
          {activeTab === "code" && (
            <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#17181B] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-base font-medium text-[#F3F4F6]">
                    Editor JavaScript Canvas
                  </h1>
                  <p className="text-xs text-[#9CA3AF]">
                    Helper 2D: U.cam, U.char, U.chatCard, U.noteSheet, U.slashFx, U.drawPhoto
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center rounded-lg border border-white/[0.08] bg-[#1E2025] p-0.5">
                    {(["2d", "3d"] as EngineMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setEngineMode(m)}
                        className={`rounded-md px-2.5 py-1 font-mono text-xs uppercase transition-colors ${
                          engineMode === m
                            ? "bg-[#3B82F6] text-white"
                            : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  <select
                    aria-label="Pilih template JavaScript"
                    onChange={(e) => {
                      const found = allTemplates.find(
                        (tpl) => tpl.id === e.target.value
                      );
                      if (found) {
                        setCode(found.code);
                        if (found.mode) setEngineMode(found.mode);
                        setCurrentTime(0);
                        setStatusNotice(
                          `Template "${found.name}" dimuat (${found.mode.toUpperCase()}).`
                        );
                      }
                    }}
                    className="h-9 rounded-lg border border-white/[0.08] bg-[#1E2025] px-3 text-xs text-[#F3F4F6] focus:border-[#3B82F6] focus:outline-none"
                  >
                    {allTemplates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.category}: {tpl.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {(compiled.error || parsed.parseWarnings.length > 0) && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-200">
                  {compiled.error && <p>Syntax error: {compiled.error}</p>}
                  {parsed.parseWarnings.map((w, idx) => (
                    <p key={idx}>{w}</p>
                  ))}
                </div>
              )}

              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                rows={18}
                className="w-full rounded-xl border border-white/[0.08] bg-[#0F1115] p-4 font-mono text-xs leading-relaxed text-[#F3F4F6] focus:border-[#3B82F6] focus:outline-none"
              />

              {parsed.propsSchema.length > 0 && (
                <div className="rounded-xl border border-white/[0.08] bg-[#1E2025] p-4">
                  <h2 className="mb-3 text-xs font-medium text-[#D1D5DB]">
                    Properti Komposisi (/* props */)
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {parsed.propsSchema.map((prop) => {
                      const currentVal = propValues[prop.key] ?? prop.value;
                      const imgAsset = uploadedImages[prop.key];
                      return (
                        <div
                          key={prop.key}
                          className="flex flex-col gap-1.5 rounded-lg border border-white/[0.06] bg-[#17181B] p-3 text-xs"
                        >
                          <div className="flex items-center justify-between text-[#9CA3AF]">
                            <span>{prop.label}</span>
                            <span className="max-w-[140px] truncate font-mono tabular-nums text-[#F3F4F6]">
                              {prop.type === "image"
                                ? imgAsset
                                  ? `${imgAsset.width}×${imgAsset.height}`
                                  : "Kosong"
                                : String(currentVal)}
                            </span>
                          </div>
                          {prop.type === "image" ? (
                            <div className="flex flex-col gap-2">
                              <div className="flex items-center gap-2">
                                <label className="flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#3B82F6] px-2.5 text-xs font-medium text-white transition-colors hover:bg-[#2563EB]">
                                  <Upload className="h-3.5 w-3.5 stroke-[1.75]" />
                                  <span>{imgAsset ? "Ganti Foto" : "Unggah Foto"}</span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleImagePropUpload(prop.key, e)}
                                    className="hidden"
                                  />
                                </label>
                                {imgAsset && (
                                  <button
                                    type="button"
                                    onClick={() => handleImagePropClear(prop.key)}
                                    className="flex h-8 items-center justify-center rounded-md border border-white/[0.08] bg-[#0F1115] px-2.5 text-xs text-[#9CA3AF] hover:text-red-400"
                                    title="Hapus foto"
                                  >
                                    <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
                                  </button>
                                )}
                              </div>
                              {imgAsset && (
                                <div className="flex items-center gap-2 rounded-md border border-white/[0.06] bg-[#0F1115] p-1.5">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={imgAsset.url}
                                    alt={prop.label}
                                    className="h-8 w-8 rounded object-cover"
                                  />
                                  <span className="truncate font-mono text-[11px] text-[#93C5FD]">
                                    {imgAsset.name}
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : prop.type === "color" ? (
                            <input
                              type="color"
                              value={String(currentVal)}
                              onChange={(e) =>
                                setPropValues((p) => ({ ...p, [prop.key]: e.target.value }))
                              }
                              className="h-8 w-full cursor-pointer rounded bg-transparent"
                            />
                          ) : prop.type === "range" ? (
                            <input
                              type="range"
                              min={prop.min ?? 0}
                              max={prop.max ?? 10}
                              step={prop.step ?? 0.1}
                              value={Number(currentVal)}
                              onChange={(e) =>
                                setPropValues((p) => ({
                                  ...p,
                                  [prop.key]: parseFloat(e.target.value),
                                }))
                              }
                              className="accent-[#3B82F6]"
                            />
                          ) : prop.type === "checkbox" ? (
                            <input
                              type="checkbox"
                              checked={Boolean(currentVal)}
                              onChange={(e) =>
                                setPropValues((p) => ({
                                  ...p,
                                  [prop.key]: e.target.checked,
                                }))
                              }
                              className="h-4 w-4 accent-[#3B82F6]"
                            />
                          ) : (
                            <input
                              type={prop.type === "number" ? "number" : "text"}
                              value={String(currentVal)}
                              onChange={(e) =>
                                setPropValues((p) => ({
                                  ...p,
                                  [prop.key]:
                                    prop.type === "number"
                                      ? parseFloat(e.target.value) || 0
                                      : e.target.value,
                                }))
                              }
                              className="h-8 rounded-md border border-white/[0.08] bg-[#0F1115] px-2.5 text-xs text-[#F3F4F6]"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "voice" && (
            <div className="flex flex-col gap-5 rounded-2xl border border-white/[0.08] bg-[#17181B] p-5">
              <div>
                <h1 className="text-base font-medium text-[#F3F4F6]">
                  Voice & Katalog Efek Suara
                </h1>
                <p className="text-xs text-[#9CA3AF]">
                  Unggah file voice utama untuk mengunci durasi dan ritme render video
                </p>
              </div>

              <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.16] bg-[#1E2025] p-6 text-center transition-colors hover:border-[#3B82F6]">
                <Upload className="h-6 w-6 stroke-[1.5] text-[#3B82F6]" />
                <span className="text-sm font-medium text-[#F3F4F6]">
                  {voiceFile ? voiceFile.name : "Pilih file voice (MP3, WAV, M4A)"}
                </span>
                <span className="text-xs text-[#9CA3AF]">
                  {voiceFile
                    ? `Durasi terdeteksi: ${voiceDuration.toFixed(2)} detik`
                    : "Wajib diunggah sebelum tombol Render diaktifkan"}
                </span>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleVoiceUpload}
                  className="hidden"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.08] bg-[#1E2025] p-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-[#D1D5DB]">
                      <Volume2 className="h-4 w-4 stroke-[1.5] text-[#9CA3AF]" />
                      Volume Voice
                    </span>
                    <span className="font-mono tabular-nums text-[#F3F4F6]">
                      {Math.round(voiceVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={voiceVolume}
                    onChange={(e) => setVoiceVolume(parseFloat(e.target.value))}
                    className="w-full accent-[#3B82F6]"
                  />
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#1E2025] p-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-[#D1D5DB]">
                      <Sparkles className="h-4 w-4 stroke-[1.5] text-[#9CA3AF]" />
                      Volume Efek Timeline
                    </span>
                    <span className="font-mono tabular-nums text-[#F3F4F6]">
                      {Math.round(effectVolume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1.5}
                    step={0.05}
                    value={effectVolume}
                    onChange={(e) => setEffectVolume(parseFloat(e.target.value))}
                    className="w-full accent-[#3B82F6]"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#1E2025] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xs font-medium text-[#F3F4F6]">
                      Efek Suara Otomatis dari Kode & Scene
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
                      Mendeteksi kata kunci seperti slash, chat, kertas, ledakan, ganti scene, atau klik
                    </p>
                  </div>
                  <label className="flex shrink-0 cursor-pointer items-center gap-2 text-xs text-[#F3F4F6]">
                    <input
                      type="checkbox"
                      checked={autoEffectsEnabled}
                      onChange={(e) => setAutoEffectsEnabled(e.target.checked)}
                      className="h-4 w-4 accent-[#3B82F6]"
                    />
                    <span>Aktif</span>
                  </label>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {autoEffectsEnabled && autoSoundEvents.length > 0 ? (
                    autoSoundEvents.map((ev, idx) => (
                      <span
                        key={`${ev.n}-${ev.t}-${idx}`}
                        className="rounded-md border border-white/[0.08] bg-[#17181B] px-2 py-1 font-mono text-[11px] tabular-nums text-[#D1D5DB]"
                      >
                        {ev.t.toFixed(2)}s · {ev.n}
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-[#9CA3AF]">
                      {autoEffectsEnabled
                        ? "Belum ada kata kunci pemicu di kode saat ini."
                        : "Efek otomatis sedang dimatikan."}
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#1E2025] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-medium text-[#F3F4F6]">
                    Katalog Efek Suara ({SOUND_CATALOG.length} efek)
                  </h2>
                  <span className="font-mono text-[11px] text-[#9CA3AF]">
                    Playhead: {formatSeconds(currentTime)}
                  </span>
                </div>

                <div className="mb-3 flex flex-wrap gap-1.5">
                  {[
                    "Semua",
                    "Transisi & Scene",
                    "Ledakan & Impact",
                    "Klik & Ketik",
                    "Sci-Fi & Glitch",
                    "Bell & Jingle",
                    "Drum & Gelembung",
                  ].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedFxCategory(cat)}
                      className={`rounded-md px-2.5 py-1 text-[11px] transition-colors ${
                        selectedFxCategory === cat
                          ? "bg-[#3B82F6] text-white"
                          : "bg-[#17181B] text-[#9CA3AF] hover:text-[#F3F4F6]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid max-h-72 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                  {SOUND_CATALOG.filter(
                    (item) => selectedFxCategory === "Semua" || item.category === selectedFxCategory
                  ).map((fx) => (
                    <div
                      key={fx.id}
                      className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#17181B] px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#F3F4F6]">{fx.label}</p>
                        <p className="font-mono text-[11px] text-[#9CA3AF]">{fx.id}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const ctx = new AudioContext();
                            playSyntheticEffect(ctx, fx.id, ctx.currentTime, effectVolume);
                          }}
                          className="rounded-md border border-white/[0.08] px-2 py-1 text-[11px] text-[#D1D5DB] hover:bg-[#1E2025]"
                        >
                          Tes
                        </button>
                        <button
                          type="button"
                          onClick={() => insertTimelineSnippet(fx.id)}
                          className="rounded-md bg-[#3B82F6]/15 px-2 py-1 text-[11px] text-[#93C5FD] hover:bg-[#3B82F6]/25"
                        >
                          + Detik
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "render" && (
            <div className="flex flex-col gap-5 rounded-2xl border border-white/[0.08] bg-[#17181B] p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-base font-medium text-[#F3F4F6]">
                    Pengaturan Render Perangkat
                  </h1>
                  <p className="text-xs text-[#9CA3AF]">
                    Rendering dilakukan langsung di browser agar server tetap ringan
                  </p>
                </div>

                <label className="flex cursor-pointer items-center gap-2 text-xs text-[#D1D5DB]">
                  <input
                    type="checkbox"
                    checked={useConfigFromCode}
                    onChange={(e) => setUseConfigFromCode(e.target.checked)}
                    className="h-4 w-4 accent-[#3B82F6]"
                  />
                  <span>Config dari kode</span>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-white/[0.08] bg-[#1E2025] p-3.5">
                  <span className="text-xs text-[#9CA3AF]">Resolusi</span>
                  <select
                    value={resolution}
                    disabled={isRendering}
                    onChange={(e) =>
                      setResolution(Number(e.target.value) as ResolutionOption)
                    }
                    className="mt-1.5 h-9 w-full rounded-lg border border-white/[0.08] bg-[#17181B] px-2.5 font-mono text-xs text-[#F3F4F6]"
                  >
                    <option value={480}>480p (Ringan)</option>
                    <option value={720}>720p (Seimbang)</option>
                    <option value={1080}>1080p (Tinggi)</option>
                  </select>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#1E2025] p-3.5">
                  <span className="text-xs text-[#9CA3AF]">Frame Rate</span>
                  <select
                    value={fps}
                    disabled={isRendering}
                    onChange={(e) => setFps(Number(e.target.value) as FpsOption)}
                    className="mt-1.5 h-9 w-full rounded-lg border border-white/[0.08] bg-[#17181B] px-2.5 font-mono text-xs text-[#F3F4F6]"
                  >
                    <option value={24}>24 FPS</option>
                    <option value={30}>30 FPS</option>
                    <option value={60}>60 FPS</option>
                  </select>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#1E2025] p-3.5">
                  <span className="text-xs text-[#9CA3AF]">Durasi Preview (Tanpa Voice)</span>
                  <select
                    value={previewDuration}
                    disabled={isRendering || voiceDuration > 0}
                    onChange={(e) => setPreviewDuration(Number(e.target.value))}
                    className="mt-1.5 h-9 w-full rounded-lg border border-white/[0.08] bg-[#17181B] px-2.5 font-mono text-xs text-[#F3F4F6]"
                  >
                    <option value={6}>6 detik</option>
                    <option value={15}>15 detik</option>
                    <option value={30}>30 detik</option>
                    <option value={60}>60 detik</option>
                  </select>
                </div>
              </div>

              {engineMode === "3d" && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                  <p className="font-medium text-amber-100">
                    Peringatan Render Mode 3D (WebGL / Three.js)
                  </p>
                  <p className="mt-1 leading-relaxed text-amber-200/90">
                    Mode 3D memakai GPU/WebGL di perangkat kamu dan bisa terasa berat pada resolusi
                    1080p atau 60 FPS di HP. Disarankan memakai 720p / 30 FPS jika perangkat mulai
                    hangat atau frame melambat.
                  </p>
                </div>
              )}

              <div className="rounded-xl border border-white/[0.08] bg-[#1E2025] p-4 text-xs">
                <p className="mb-2 font-medium text-[#F3F4F6]">
                  Peringatan Sebelum Mulai Render ({totalFrames} frame)
                </p>
                <ul className="space-y-1.5 text-[#9CA3AF]">
                  <li>
                    1. File voice:{" "}
                    <span className="text-[#F3F4F6]">
                      {voiceFile
                        ? `${voiceFile.name} (${voiceDuration.toFixed(1)}s)`
                        : "Belum diunggah (wajib diisi di tab Voice)"}
                    </span>
                  </li>
                  <li>
                    2. Tetap buka tab browser ini dan jaga layar tetap menyala sampai
                    progres mencapai 100%.
                  </li>
                  <li>
                    3. Watermark <span className="font-mono">{PERMANENT_WATERMARK_TEXT}</span>{" "}
                    otomatis disematkan di tengah bawah frame.
                  </li>
                </ul>
              </div>

              {renderWarning && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  {renderWarning}
                </div>
              )}

              {isRendering ? (
                <div className="space-y-3 rounded-xl border border-[#3B82F6]/30 bg-[#1E2025] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#F3F4F6]">
                      Sedang merender di perangkat...
                    </span>
                    <span className="font-mono tabular-nums text-[#3B82F6]">
                      {renderProgress}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#111214]">
                    <div
                      className="h-full bg-[#3B82F6] transition-[width] duration-150"
                      style={{ width: `${renderProgress}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      abortRenderRef.current = true;
                    }}
                    className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-200 hover:bg-red-500/20"
                  >
                    Batalkan Render
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleStartClientRender}
                  disabled={!voiceFile}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#3B82F6] px-5 text-sm font-medium text-white transition-colors hover:bg-[#2563EB] disabled:cursor-not-allowed disabled:bg-[#1E2025] disabled:text-[#6B7280]"
                >
                  <Video className="h-4 w-4 stroke-[1.75]" />
                  <span>
                    {voiceFile
                      ? `Render Video (${voiceDuration.toFixed(1)}s)`
                      : "Unggah Voice Dulu untuk Render"}
                  </span>
                </button>
              )}
            </div>
          )}

          {activeTab === "saved" && (
            <div className="flex flex-col gap-5 rounded-2xl border border-white/[0.08] bg-[#17181B] p-5">
              <div>
                <h1 className="text-base font-medium text-[#F3F4F6]">
                  Hasil Video & Komposisi Tersimpan
                </h1>
                <p className="text-xs text-[#9CA3AF]">
                  Unduh video hasil render atau simpan kode komposisi di browser
                </p>
              </div>

              {renderedVideoUrl && (
                <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#1E2025] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-[#F3F4F6]">
                        Hasil Render Terbaru
                      </span>
                      <p className="font-mono text-[11px] text-[#9CA3AF]">
                        {renderedSizeMb} MB · {fileExtension.toUpperCase()}
                      </p>
                    </div>
                    <a
                      href={renderedVideoUrl}
                      download={`c2v-kejaa-${Date.now()}.${fileExtension}`}
                      className="flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2563EB]"
                    >
                      <Download className="h-3.5 w-3.5 stroke-[1.75]" />
                      <span>Download .{fileExtension}</span>
                    </a>
                  </div>
                  <video
                    src={renderedVideoUrl}
                    controls
                    className="max-h-[340px] w-full rounded-lg bg-black"
                  />
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="Nama komposisi"
                  className="h-10 flex-1 rounded-xl border border-white/[0.08] bg-[#0F1115] px-3.5 text-xs text-[#F3F4F6]"
                />
                <button
                  type="button"
                  onClick={handleSaveComposition}
                  className="h-10 rounded-xl bg-[#F3F4F6] px-4 text-xs font-medium text-[#111214] transition-colors hover:bg-white"
                >
                  Simpan Komposisi
                </button>
              </div>

              <div className="space-y-2">
                {savedDrafts.length === 0 ? (
                  <p className="rounded-xl border border-white/[0.06] bg-[#1E2025] p-4 text-xs text-[#9CA3AF]">
                    Belum ada komposisi tersimpan di perangkat ini.
                  </p>
                ) : (
                  savedDrafts.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#1E2025] px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#F3F4F6]">{item.name}</p>
                        <p className="font-mono text-[11px] text-[#9CA3AF]">
                          {item.ratio} • {item.resolution}p • {item.updatedAt}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCode(item.code);
                            setRatio(item.ratio);
                            setResolution(item.resolution);
                            setFps(item.fps);
                            setActiveTab("code");
                            setStatusNotice(`Komposisi "${item.name}" dimuat.`);
                          }}
                          className="rounded-lg border border-white/[0.08] px-2.5 py-1.5 text-[#F3F4F6] hover:bg-[#17181B]"
                        >
                          Muat
                        </button>
                        <button
                          type="button"
                          aria-label="Hapus komposisi"
                          onClick={() => {
                            const filtered = savedDrafts.filter((d) => d.id !== item.id);
                            setSavedDrafts(filtered);
                            localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(filtered));
                          }}
                          className="rounded-lg border border-white/[0.08] p-1.5 text-[#9CA3AF] hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </section>
      </main>

      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.08] bg-[#141518]/95 backdrop-blur"
      >
        <div className="mx-auto grid h-16 max-w-xl grid-cols-4 px-2">
          {(
            [
              { id: "code", label: "Code", icon: Code2 },
              { id: "voice", label: "Voice", icon: Volume2 },
              { id: "render", label: "Render", icon: SlidersHorizontal },
              { id: "saved", label: "Hasil", icon: FolderArchive },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 text-xs transition-colors ${
                  active ? "text-[#3B82F6]" : "text-[#9CA3AF] hover:text-[#F3F4F6]"
                }`}
              >
                <Icon className="h-4 w-4 stroke-[1.5]" />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
