import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { teaAudio } from "./audio";
import { FoamSim } from "./foamSim";
import { loadGallery, saveTea } from "./gallery";
import { analyzeWhisk, classifyPattern } from "./gestures";
import { PATTERNS, QUALITY, qualityFromFoam } from "./patterns";
import { composeShareCard, downloadDataUrl } from "./shareCard";
import { GalleryScreen } from "./screens/GalleryScreen";
import { IntroScreen } from "./screens/IntroScreen";
import { LoreScreen } from "./screens/LoreScreen";
import { RevealOverlay } from "./screens/RevealOverlay";
import { TeaBowl } from "./TeaBowl";
import type { Phase, TeaResult, WhiskSample } from "./types";
import { asset } from "./assets";

export function TeaApp() {
  const sim = useMemo(() => {
    if (typeof document === "undefined") {
      return null as unknown as FoamSim;
    }
    return new FoamSim();
  }, []);
  const [phase, setPhase] = useState<Phase>("intro");
  const [whisking, setWhisking] = useState(false);
  const [foamUi, setFoamUi] = useState(0);
  const [hint, setHint] = useState("以指为筅，顺时针击拂");
  const [result, setResult] = useState<TeaResult | null>(null);
  const [gallery, setGallery] = useState<TeaResult[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [muted, setMuted] = useState(false);
  const [ready, setReady] = useState(false);
  const samples = useRef<WhiskSample[]>([]);
  const settleTimer = useRef<number | null>(null);
  const pourTimer = useRef<number | null>(null);
  const foamPoll = useRef<number | null>(null);
  const returnTo = useRef<Phase>("intro");
  const snapshotRef = useRef<string>("");

  useEffect(() => {
    setReady(true);
    setGallery(loadGallery());
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    sim.reduced = reduce.matches;
  }, [sim]);

  const clearSettle = () => {
    if (settleTimer.current) {
      window.clearTimeout(settleTimer.current);
      settleTimer.current = null;
    }
  };

  const beginPour = useCallback(() => {
    teaAudio.unlock();
    teaAudio.pour();
    sim.reset();
    samples.current = [];
    setResult(null);
    setSaved(false);
    setFoamUi(0);
    setHint("以指为筅，顺时针击拂");
    setPhase("pour");
    if (pourTimer.current) window.clearTimeout(pourTimer.current);
    pourTimer.current = window.setTimeout(() => {
      setPhase("whisk");
    }, 2000);
  }, [sim]);

  const revealNow = useCallback(() => {
    clearSettle();
    const foam = Math.max(sim.foamAmount, sim.foamPeak);
    if (foam < 0.14 && samples.current.length < 8) {
      setHint("再击拂片刻，待沫饽生起");
      return;
    }
    const profile = analyzeWhisk(samples.current, foam);
    const patternId = classifyPattern(profile);
    sim.setPattern(patternId);
    const quality = qualityFromFoam(foam);
    const def = PATTERNS[patternId];
    const next: TeaResult = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      patternId,
      title: def.title,
      verses: def.verses,
      quality,
      qualityLabel: QUALITY[quality].label,
      createdAt: Date.now(),
      thumb: "",
    };
    setResult(next);
    setPhase("reveal");
    teaAudio.setWhisk(0);
    teaAudio.chime();
    try {
      navigator.vibrate?.(18);
    } catch {
      /* ignore */
    }
    window.setTimeout(() => {
      const tea = sim.renderTea();
      next.thumb = tea.toDataURL("image/jpeg", 0.7);
      snapshotRef.current = tea.toDataURL("image/png");
      setResult({ ...next });
    }, sim.reduced ? 80 : 1600);
  }, [sim]);

  const onDown = useCallback(() => {
    if (phase !== "whisk" && phase !== "settle") return;
    clearSettle();
    setWhisking(true);
    setPhase("whisk");
  }, [phase]);

  const onWhisk = useCallback(
    (x: number, y: number, px: number, py: number, dt: number) => {
      const r = Math.hypot(x, y);
      if (r > 1.15) return;
      sim.whisk(x, y, px, py, dt);
      const t = performance.now() / 1000;
      samples.current.push({ x, y, t });
      if (samples.current.length > 800) samples.current.splice(0, 200);
      const speed = Math.hypot(x - px, y - py) / Math.max(dt, 0.008);
      teaAudio.setWhisk(speed);
      if (speed > 2.2 && Math.random() < 0.08) teaAudio.pop();
    },
    [sim],
  );

  const onUp = useCallback(() => {
    setWhisking(false);
    teaAudio.setWhisk(0);
    const foam = sim.foamAmount;
    if (foam >= 0.2 || samples.current.length > 30) {
      setPhase("settle");
      setHint("松手，观花");
      clearSettle();
      settleTimer.current = window.setTimeout(() => {
        revealNow();
      }, 1100);
    } else {
      setHint("再击拂片刻，待沫饽生起");
    }
  }, [revealNow, sim]);

  useEffect(() => {
    if (phase !== "whisk" && phase !== "settle" && phase !== "pour") {
      if (foamPoll.current) window.clearInterval(foamPoll.current);
      return;
    }
    foamPoll.current = window.setInterval(() => {
      const a = sim.foamAmount;
      setFoamUi(a);
      if (phase === "whisk") {
        if (a > 0.45) setHint("乳花将成，可松手观花");
        else if (a > 0.22) setHint("沫饽已起，再凝神片刻");
      }
    }, 180);
    return () => {
      if (foamPoll.current) window.clearInterval(foamPoll.current);
    };
  }, [phase, sim]);

  useEffect(() => {
    if (phase !== "reveal") return;
    const start = performance.now();
    let raf = 0;
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / (sim.reduced ? 200 : 2000));
      sim.reveal = t;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, sim]);

  const onSave = async () => {
    if (!result || saving) return;
    setSaving(true);
    try {
      const card = await composeShareCard(
        snapshotRef.current || result.thumb,
        result,
        asset("tea/paper.jpg"),
      );
      const stored = { ...result, thumb: snapshotRef.current || result.thumb };
      saveTea(stored);
      setGallery(loadGallery());
      setSaved(true);
      downloadDataUrl(card, `${result.title}.jpg`);
      if (navigator.share) {
        const blob = await (await fetch(card)).blob();
        const file = new File([blob], `${result.title}.jpg`, { type: "image/jpeg" });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: result.title, text: result.verses.join("\n") });
        }
      }
    } catch {
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const toggleMute = () => {
    teaAudio.unlock();
    const next = !muted;
    setMuted(next);
    teaAudio.setMuted(next);
  };

  if (!ready) {
    return <div className="min-h-dvh bg-ink" />;
  }

  const showBowl = phase === "pour" || phase === "whisk" || phase === "settle" || phase === "reveal";
  const showRoom = phase !== "gallery" && phase !== "lore";

  return (
    <div className="relative min-h-dvh overflow-hidden bg-ink text-paper">
      {showRoom && (
        <div className="pointer-events-none absolute inset-0">
          <img
            src={asset("tea/room.jpg")}
            alt=""
            className="size-full object-cover object-[center_20%]"
          />
          <div className="absolute inset-0 bg-ink/45" />
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-ink to-transparent" />
        </div>
      )}

      {phase === "intro" && (
        <IntroScreen
          onStart={beginPour}
          onGallery={() => {
            returnTo.current = "intro";
            setPhase("gallery");
          }}
          onLore={() => {
            returnTo.current = "intro";
            setPhase("lore");
          }}
        />
      )}

      {phase === "gallery" && (
        <GalleryScreen
          items={gallery}
          onBack={() => setPhase(returnTo.current)}
          onOpen={(item) => {
            setResult(item);
            snapshotRef.current = item.thumb;
            setSaved(true);
            sim.reset();
            sim.setPattern(item.patternId);
            sim.reveal = 1;
            sim.fill = 1;
            sim.pourT = 2;
            sim.step(0.016, false, false);
            setPhase("reveal");
          }}
        />
      )}

      {phase === "lore" && (
        <LoreScreen onBack={() => setPhase(returnTo.current)} />
      )}

      {showBowl && (
        <div className="relative flex min-h-dvh flex-col items-center">
          <header className="z-10 flex w-full items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))]">
            <Button
              variant="text"
              size="icon"
              className="text-paper"
              aria-label={muted ? "打开声音" : "关闭声音"}
              onClick={toggleMute}
            >
              {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            </Button>
            <p className="font-display text-xs tracking-[0.5em] text-paper-dim">点茶</p>
            <Button
              variant="text"
              size="sm"
              className="text-paper-dim"
              onClick={() => {
                returnTo.current = phase;
                setPhase("gallery");
              }}
            >
              茶谱
            </Button>
          </header>

          <div
            className={
              phase === "reveal"
                ? "flex flex-1 flex-col items-center justify-start pt-2"
                : "flex flex-1 flex-col items-center justify-center pb-28 pt-2"
            }
          >
            <TeaBowl
              sim={sim}
              phase={phase}
              whisking={whisking}
              compact={phase === "reveal"}
              onWhisk={onWhisk}
              onDown={onDown}
              onUp={onUp}
            />
            {phase !== "reveal" && (
              <p className="mt-6 min-h-6 font-display text-xs tracking-[0.32em] text-paper-dim">
                {phase === "pour" ? "候汤 · 注水" : hint}
              </p>
            )}
            {(phase === "whisk" || phase === "settle") && foamUi > 0.18 && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-4"
                onClick={revealNow}
              >
                观花
              </Button>
            )}
          </div>

          {phase === "reveal" && result && (
            <RevealOverlay
              result={result}
              saving={saving}
              saved={saved}
              onAgain={beginPour}
              onSave={onSave}
              onGallery={() => {
                returnTo.current = "reveal";
                setPhase("gallery");
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
