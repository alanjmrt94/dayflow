import { useCallback, useRef } from "react";

const THEME_FREQ: Record<string, number> = {
  cats: 480,
  cats2: 500,
  cacti: 360,
  llamas: 400,
  dogs: 440,
  dogs2: 455,
  botanical: 330,
  minimal: 420,
  unicorn: 540,
  gopher: 390,
  grandma: 300,
};

/** Short synthetic “tapita de marcador” click via Web Audio. */
export function useMarkerSound(enabled: boolean, themeId = "minimal") {
  const ctxRef = useRef<AudioContext | null>(null);

  return useCallback(() => {
    if (!enabled) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      if (!ctxRef.current) {
        ctxRef.current = new Ctx();
      }
      const ctx = ctxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = themeId === "botanical" || themeId === "grandma" ? "sine" : "triangle";
      osc.frequency.value = THEME_FREQ[themeId] || 420;
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {
      /* ignore */
    }
  }, [enabled, themeId]);
}
