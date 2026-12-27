import { useEffect, useRef } from "react";
import type { DrawTool, MarkerColor, MarkerStroke, Point } from "../types";
import { inkFill, PENCIL_INK, strokeInk, WHITEBOARD_INK } from "../types";

type Palette = Partial<Record<MarkerColor, string>>;

type Props = {
  strokes: MarkerStroke[];
  color: MarkerColor;
  ink: string;
  tool: DrawTool;
  drawingEnabled: boolean;
  eraseEnabled?: boolean;
  onChange: (strokes: MarkerStroke[]) => void;
  onStrokeStart?: () => void;
  palette?: Palette;
};

const OVERLAP_DIST = 0.018;
const SELF_SKIP = 12;
const ERASE_HARD = 0.016;
const ERASE_PENCIL = 0.012;
const ERASE_CLOTH = 0.055;
const INK_MIN = 0.08;
const HOLD_MS = 320;
const HOLD_MOVE = 0.0035;
const INK_RECOVER_PER_MS = 0.00018;

const CURSORS: Record<DrawTool, string> = {
  marker: cursorUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M6 26 L14 8 L20 10 L12 28 Z" fill="#c82828" stroke="#1a1a1a" stroke-width="1.2"/><path d="M14 8 L17 3 L23 5 L20 10 Z" fill="#f2d27a" stroke="#1a1a1a" stroke-width="1"/></svg>`,
    6,
    28,
    "crosshair",
  ),
  whiteboard: cursorUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><rect x="13" y="3" width="7" height="18" rx="2" fill="#222" stroke="#111"/><path d="M13 21 L16.5 29 L20 21 Z" fill="#111"/></svg>`,
    16,
    29,
    "crosshair",
  ),
  pencil: cursorUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M7 25 L20 6 L25 9 L12 28 Z" fill="#d8c48a" stroke="#333" stroke-width="1.1"/><path d="M7 25 L12 28 L9 30 Z" fill="#3d3d3d"/></svg>`,
    8,
    29,
    "crosshair",
  ),
  eraser: cursorUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="11" fill="rgba(230,230,230,0.85)" stroke="#666" stroke-width="1.4"/><circle cx="16" cy="16" r="4" fill="none" stroke="#888"/></svg>`,
    16,
    16,
    "cell",
  ),
};

const RIGHT_ERASE_CURSORS: Record<DrawTool, string> = {
  marker: cursorUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M6 26 L14 8 L20 10 L12 28 Z" fill="#f4f1ea" stroke="#1a1a1a" stroke-width="1.2"/><path d="M14 8 L17 3 L23 5 L20 10 Z" fill="#c82828" stroke="#1a1a1a" stroke-width="1"/></svg>`,
    6,
    28,
    "crosshair",
  ),
  whiteboard: cursorUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><circle cx="16" cy="16" r="13" fill="rgba(230,230,230,0.88)" stroke="#555" stroke-width="1.5"/><circle cx="16" cy="16" r="5" fill="none" stroke="#888"/></svg>`,
    16,
    16,
    "cell",
  ),
  pencil: CURSORS.eraser,
  eraser: CURSORS.eraser,
};

function cursorUrl(svg: string, x: number, y: number, fallback: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${x} ${y}, ${fallback}`;
}

function hashJitter(id: string, i: number): number {
  let h = 0;
  const s = `${id}:${i}`;
  for (let n = 0; n < s.length; n++) h = (h * 31 + s.charCodeAt(n)) | 0;
  return ((h % 1000) / 1000) * 2 - 1;
}

function strengthOf(s: MarkerStroke): number {
  return Math.min(6, Math.max(1, s.strength || 1));
}

function pointStrength(s: MarkerStroke, i: number): number {
  const local = s.strengths?.[i];
  if (typeof local === "number" && local > 0) return Math.min(6, Math.max(1, local));
  return strengthOf(s);
}

function dist(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function clamp(n: number, a: number, b: number): number {
  return Math.min(b, Math.max(a, n));
}

function hexOf(stroke: MarkerStroke, palette?: Palette): string {
  return strokeInk(stroke, palette);
}

function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: MarkerStroke,
  w: number,
  h: number,
  palette?: Palette,
) {
  if (stroke.points.length < 2 && !(stroke.blots && stroke.blots.length)) return;
  const strength = strengthOf(stroke);
  const tool = stroke.tool || "marker";
  const hex = hexOf(stroke, palette);
  const wornMul = stroke.worn ? 0.92 : 1;

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalAlpha = 1;

  if (stroke.points.length >= 2) {
    if (tool === "pencil") {
      ctx.strokeStyle = inkFill(PENCIL_INK, 1, Math.min(0.95, stroke.opacity + 0.08));
      ctx.lineWidth = stroke.width * 0.55;
      ctx.beginPath();
      const first = stroke.points[0];
      ctx.moveTo(first.x * w + hashJitter(stroke.id, 0) * 0.12, first.y * h);
      for (let i = 1; i < stroke.points.length; i++) {
        const p = stroke.points[i];
        ctx.lineTo(p.x * w + hashJitter(stroke.id, i) * 0.18, p.y * h + hashJitter(stroke.id, i + 97) * 0.08);
      }
      ctx.stroke();
    } else if (tool === "whiteboard") {
      ctx.strokeStyle = inkFill(WHITEBOARD_INK, 1, Math.min(0.92, stroke.opacity));
      for (let i = 1; i < stroke.points.length; i++) {
        const a = stroke.points[i - 1];
        const b = stroke.points[i];
        const width = stroke.widths?.[i] ?? stroke.width;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(a.x * w, a.y * h);
        ctx.lineTo(b.x * w, b.y * h);
        ctx.stroke();
      }
    } else {
      const jitterAmp = stroke.worn ? 1.1 : 0.5;
      if (stroke.inks && stroke.inks.length === stroke.points.length) {
        const stamp = (x: number, y: number, ink: number, i: number, local: number) => {
          const level = Math.min(6, Math.max(1, local));
          const radius = (stroke.width * (1 + 0.16 * (level - 1))) / 2;
          const alpha = Math.min(0.96, stroke.opacity * ink * wornMul + 0.08 * (level - 1));
          ctx.fillStyle = inkFill(hex, Math.round(level), alpha);
          ctx.beginPath();
          ctx.arc(
            x * w + hashJitter(stroke.id, i) * jitterAmp * 0.35,
            y * h + hashJitter(stroke.id, i + 97) * jitterAmp * 0.2,
            radius,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        };
        stamp(stroke.points[0].x, stroke.points[0].y, stroke.inks[0] ?? 1, 0, pointStrength(stroke, 0));
        for (let i = 1; i < stroke.points.length; i++) {
          const a = stroke.points[i - 1];
          const b = stroke.points[i];
          const inkA = stroke.inks[i - 1] ?? 1;
          const inkB = stroke.inks[i] ?? 1;
          const strA = pointStrength(stroke, i - 1);
          const strB = pointStrength(stroke, i);
          const span = Math.hypot((b.x - a.x) * w, (b.y - a.y) * h);
          const radius = (stroke.width * (1 + 0.16 * (Math.max(strA, strB) - 1))) / 2;
          const steps = Math.max(1, Math.ceil(span / Math.max(1.2, radius * 0.45)));
          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            stamp(
              a.x + (b.x - a.x) * t,
              a.y + (b.y - a.y) * t,
              inkA + (inkB - inkA) * t,
              i,
              strA + (strB - strA) * t,
            );
          }
        }
      } else {
        const alpha = Math.min(0.95, stroke.opacity + 0.06 * (strength - 1));
        ctx.strokeStyle = inkFill(hex, strength, alpha);
        ctx.lineWidth = stroke.width * (1 + 0.18 * (strength - 1)) * (stroke.worn ? 0.85 : 1);
        ctx.shadowColor = inkFill(hex, strength, 0.25);
        ctx.shadowBlur = 1.5 + strength * 0.4;
        ctx.beginPath();
        const first = stroke.points[0];
        ctx.moveTo(first.x * w + hashJitter(stroke.id, 0) * jitterAmp * 0.4, first.y * h);
        for (let i = 1; i < stroke.points.length; i++) {
          const p = stroke.points[i];
          ctx.lineTo(
            p.x * w + hashJitter(stroke.id, i) * jitterAmp,
            p.y * h + hashJitter(stroke.id, i + 97) * jitterAmp * 0.4,
          );
        }
        ctx.stroke();
      }
    }
  }

  if (stroke.blots?.length) {
    for (const blot of stroke.blots) {
      const r = Math.max(3.2, stroke.width * 0.72);
      ctx.fillStyle = inkFill(hex, Math.max(strength, 5), 0.78);
      ctx.beginPath();
      ctx.arc(blot.x * w, blot.y * h, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function markerInkMatch(s: MarkerStroke, hex: string, palette?: Palette): boolean {
  if ((s.tool || "marker") !== "marker") return false;
  return hexOf(s, palette) === hex;
}

function maxStrengthNear(
  strokes: MarkerStroke[],
  p: Point,
  hex: string,
  palette?: Palette,
  skipTail = 0,
): number {
  let best = 0;
  for (const s of strokes) {
    if (!markerInkMatch(s, hex, palette)) continue;
    const last = Math.max(0, s.points.length - skipTail);
    for (let i = 0; i < last; i++) {
      if (dist(p, s.points[i]) < OVERLAP_DIST) {
        best = Math.max(best, pointStrength(s, i));
      }
    }
  }
  return best;
}

function darkenOverlaps(strokes: MarkerStroke[], path: Point[], hex: string, palette?: Palette): MarkerStroke[] {
  if (path.length < 1) return strokes;
  return strokes.map((s) => {
    if (!markerInkMatch(s, hex, palette)) return s;
    const strengths = s.points.map((_, i) => pointStrength(s, i));
    let changed = false;
    for (let i = 0; i < s.points.length; i++) {
      for (const q of path) {
        if (dist(s.points[i], q) < OVERLAP_DIST) {
          const next = Math.min(6, strengths[i] + 1);
          if (next !== strengths[i]) {
            strengths[i] = next;
            changed = true;
          }
          break;
        }
      }
    }
    return changed ? { ...s, strengths } : s;
  });
}

function eraseRadius(stroke: MarkerStroke): number {
  return (stroke.tool || "marker") === "whiteboard" ? ERASE_CLOTH : ERASE_HARD;
}

function rightEraseRadius(tool: DrawTool): number | undefined {
  if (tool === "eraser") return undefined;
  if (tool === "whiteboard") return ERASE_CLOTH;
  if (tool === "pencil") return ERASE_PENCIL;
  return ERASE_HARD;
}

function isEditableTarget(el: Element | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    return !el.disabled && !el.readOnly;
  }
  if (el.isContentEditable) return true;
  return !!el.closest("input, textarea, [contenteditable='true']");
}

function editableAt(x: number, y: number, canvas: HTMLCanvasElement | null): boolean {
  if (!canvas) {
    return isEditableTarget(document.elementFromPoint(x, y));
  }
  const prev = canvas.style.pointerEvents;
  canvas.style.pointerEvents = "none";
  const el = document.elementFromPoint(x, y);
  canvas.style.pointerEvents = prev;
  return isEditableTarget(el);
}

function overBoardChrome(x: number, y: number, canvas: HTMLCanvasElement | null): boolean {
  if (canvas) {
    const prev = canvas.style.pointerEvents;
    canvas.style.pointerEvents = "none";
    const el = document.elementFromPoint(x, y);
    canvas.style.pointerEvents = prev;
    return !!el?.closest(".chrome-float, .help-overlay, .grandma-nudge, .grandma-stage, .about-card");
  }
  return !!document.elementFromPoint(x, y)?.closest(".chrome-float, .help-overlay, .grandma-nudge, .grandma-stage");
}

function eraseAlong(strokes: MarkerStroke[], path: Point[], radiusOverride?: number): MarkerStroke[] {
  if (path.length < 1) return strokes;
  return strokes.filter((s) => {
    const radius = radiusOverride ?? eraseRadius(s);
    for (const p of s.points) {
      for (const q of path) {
        if (dist(p, q) < radius) return false;
      }
    }
    if (s.blots) {
      for (const p of s.blots) {
        for (const q of path) {
          if (dist(p, q) < radius) return false;
        }
      }
    }
    return true;
  });
}

export function MarkerCanvas({
  strokes,
  color,
  ink,
  tool,
  drawingEnabled,
  eraseEnabled = true,
  onChange,
  onStrokeStart,
  palette,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const committedRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const rightErase = useRef(false);
  const eraseRadiusOverride = useRef<number | undefined>(undefined);
  const current = useRef<MarkerStroke | null>(null);
  const erasePath = useRef<Point[]>([]);
  const lastTime = useRef(0);
  const lastPoint = useRef<Point | null>(null);
  const rafRef = useRef(0);
  const holdRaf = useRef(0);
  const inkRef = useRef(1);
  const recoverAt = useRef(0);
  const dwellMs = useRef(0);
  const lastBlotAt = useRef(0);
  const strokesRef = useRef(strokes);
  const toolRef = useRef(tool);
  const inkHexRef = useRef(ink);
  const paletteRef = useRef(palette);
  strokesRef.current = strokes;
  toolRef.current = tool;
  inkHexRef.current = ink;
  paletteRef.current = palette;

  const viewSize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return { canvas, w: rect.width, h: rect.height, dpr: window.devicePixelRatio || 1 };
  };

  const syncCanvasSize = (canvas: HTMLCanvasElement, w: number, h: number, dpr: number) => {
    const pw = Math.floor(w * dpr);
    const ph = Math.floor(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext("2d");
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  };

  const erasingNow = () => toolRef.current === "eraser" || rightErase.current;

  const visibleStrokes = () => {
    if (erasingNow() && erasePath.current.length > 0) {
      return eraseAlong(strokesRef.current, erasePath.current, eraseRadiusOverride.current);
    }
    return strokesRef.current;
  };

  const paintCommitted = () => {
    const size = viewSize();
    if (!size) return;
    if (!committedRef.current) committedRef.current = document.createElement("canvas");
    const layer = committedRef.current;
    const ctx = syncCanvasSize(layer, size.w, size.h, size.dpr);
    if (!ctx) return;
    ctx.clearRect(0, 0, size.w, size.h);
    const layerStrokes =
      toolRef.current === "marker" && drawing.current && current.current
        ? darkenOverlaps(visibleStrokes(), current.current.points, inkHexRef.current, paletteRef.current)
        : visibleStrokes();
    for (const s of layerStrokes) {
      drawStroke(ctx, s, size.w, size.h, paletteRef.current);
    }
  };

  const paint = () => {
    const size = viewSize();
    if (!size) return;
    const ctx = syncCanvasSize(size.canvas, size.w, size.h, size.dpr);
    if (!ctx) return;
    ctx.clearRect(0, 0, size.w, size.h);
    if (erasingNow() && drawing.current) {
      for (const s of visibleStrokes()) {
        drawStroke(ctx, s, size.w, size.h, paletteRef.current);
      }
    } else if (committedRef.current) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(committedRef.current, 0, 0);
      ctx.restore();
      ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
    }
    if (current.current && !erasingNow()) {
      drawStroke(ctx, current.current, size.w, size.h, paletteRef.current);
    }
    if (erasingNow() && erasePath.current.length > 0) {
      const size2 = size;
      const radius = eraseRadiusOverride.current ?? ERASE_CLOTH;
      ctx.save();
      ctx.strokeStyle = "rgba(210,210,210,0.35)";
      ctx.fillStyle = "rgba(230,230,230,0.22)";
      ctx.lineWidth = 2;
      const last = erasePath.current[erasePath.current.length - 1];
      ctx.beginPath();
      ctx.arc(last.x * size2.w, last.y * size2.h, radius * Math.min(size2.w, size2.h), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  };

  const schedulePaint = () => {
    if (toolRef.current === "marker" && drawing.current) paintCommitted();
    paint();
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0;
      if (toolRef.current === "marker" && drawing.current) paintCommitted();
      paint();
    });
  };

  const recoverInk = (now: number) => {
    if (!recoverAt.current) {
      recoverAt.current = now;
      return;
    }
    const dt = now - recoverAt.current;
    recoverAt.current = now;
    inkRef.current = clamp(inkRef.current + dt * INK_RECOVER_PER_MS, INK_MIN, 1);
  };

  const stopHoldLoop = () => {
    if (holdRaf.current) {
      cancelAnimationFrame(holdRaf.current);
      holdRaf.current = 0;
    }
  };

  const tickHold = () => {
    holdRaf.current = 0;
    if (!drawing.current || toolRef.current !== "marker" || !current.current) return;
    const now = performance.now();
    const prev = lastPoint.current;
    if (prev && now - lastTime.current >= HOLD_MS) {
      dwellMs.current += 16;
      if (now - lastBlotAt.current > 90) {
        current.current.blots = [...(current.current.blots || []), prev];
        lastBlotAt.current = now;
        paint();
      }
    }
    holdRaf.current = requestAnimationFrame(tickHold);
  };

  useEffect(() => {
    paintCommitted();
    paint();
    const onResize = () => {
      paintCommitted();
      paint();
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      stopHoldLoop();
    };
  }, [strokes, tool, palette?.red, palette?.blue, palette?.green, palette?.black]);

  useEffect(() => {
    if (!eraseEnabled) return;

    const canvasPoint = (clientX: number, clientY: number): Point | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
        return null;
      }
      return {
        x: (clientX - rect.left) / rect.width,
        y: (clientY - rect.top) / rect.height,
      };
    };

    const onContextMenu = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvasPoint(e.clientX, e.clientY)) return;
      if (editableAt(e.clientX, e.clientY, canvas)) return;
      if (overBoardChrome(e.clientX, e.clientY, canvas)) return;
      e.preventDefault();
    };

    const onRightDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 2) return;
      if (e.pointerType !== "mouse") return;
      const canvas = canvasRef.current;
      const p = canvasPoint(e.clientX, e.clientY);
      if (!p || !canvas) return;
      if (editableAt(e.clientX, e.clientY, canvas)) return;
      if (overBoardChrome(e.clientX, e.clientY, canvas)) return;
      if (drawing.current && !rightErase.current) return;
      e.preventDefault();
      canvas.setPointerCapture?.(e.pointerId);
      drawing.current = true;
      rightErase.current = true;
      eraseRadiusOverride.current = rightEraseRadius(toolRef.current);
      erasePath.current = [p];
      lastPoint.current = p;
      canvas.style.cursor = RIGHT_ERASE_CURSORS[toolRef.current];
      schedulePaint();
    };

    const onRightMove = (e: PointerEvent) => {
      if (!rightErase.current || !drawing.current) return;
      const p = canvasPoint(e.clientX, e.clientY);
      if (!p) return;
      erasePath.current.push(p);
      lastPoint.current = p;
      schedulePaint();
    };

    const onRightUp = (e: PointerEvent) => {
      if (!rightErase.current) return;
      if (e.pointerType === "mouse" && e.button !== 2 && e.type !== "pointercancel") return;
      endStroke();
      const canvas = canvasRef.current;
      if (canvas) canvas.style.cursor = drawingEnabled ? CURSORS[toolRef.current] : "";
    };

    window.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("pointerdown", onRightDown);
    window.addEventListener("pointermove", onRightMove);
    window.addEventListener("pointerup", onRightUp);
    window.addEventListener("pointercancel", onRightUp);
    return () => {
      window.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("pointerdown", onRightDown);
      window.removeEventListener("pointermove", onRightMove);
      window.removeEventListener("pointerup", onRightUp);
      window.removeEventListener("pointercancel", onRightUp);
    };
  }, [eraseEnabled, drawingEnabled]);

  const toNorm = (e: React.PointerEvent): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!drawingEnabled) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (rightErase.current) return;
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drawing.current = true;
    onStrokeStart?.();
    const p = toNorm(e);
    lastPoint.current = p;
    lastTime.current = performance.now();
    recoverAt.current = lastTime.current;
    dwellMs.current = 0;
    lastBlotAt.current = 0;
    inkRef.current = 1;

    if (tool === "eraser") {
      erasePath.current = [p];
      schedulePaint();
      return;
    }

    const startInk = tool === "marker" ? inkRef.current : 1;
    const startHit =
      tool === "marker" ? maxStrengthNear(strokesRef.current, p, ink, palette) : 0;
    current.current = {
      id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      color: tool === "pencil" || tool === "whiteboard" ? "black" : color,
      ink: tool === "pencil" ? PENCIL_INK : tool === "whiteboard" ? WHITEBOARD_INK : ink,
      points: [p],
      width: tool === "pencil" ? 2.4 + Math.random() * 0.4 : tool === "whiteboard" ? 5.2 : 6 + Math.random() * 2,
      opacity: tool === "pencil" ? 0.9 : tool === "whiteboard" ? 0.88 : 0.74,
      worn: false,
      tool,
      strength: 1,
      strengths: tool === "marker" ? [startHit ? Math.min(6, startHit + 1) : 1] : undefined,
      inks: tool === "marker" ? [startInk] : undefined,
      widths: tool === "whiteboard" ? [5.2] : undefined,
      blots: tool === "marker" ? [] : undefined,
    };
    if (tool === "marker") {
      stopHoldLoop();
      holdRaf.current = requestAnimationFrame(tickHold);
    }
    schedulePaint();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drawing.current) {
      recoverInk(performance.now());
      return;
    }
    const p = toNorm(e);

    if (toolRef.current === "eraser" || rightErase.current) {
      erasePath.current.push(p);
      schedulePaint();
      return;
    }

    if (!current.current) return;
    const now = performance.now();
    const dt = Math.max(now - lastTime.current, 1);
    const prev = lastPoint.current || p;
    const step = dist(p, prev);
    const speed = step / dt;

    if (tool === "marker") {
      if (step < HOLD_MOVE) {
        dwellMs.current += dt;
        if (dwellMs.current >= HOLD_MS && now - lastBlotAt.current > 90) {
          current.current.blots = [...(current.current.blots || []), p];
          lastBlotAt.current = now;
        }
      } else {
        dwellMs.current = 0;
        const consume = step * (0.42 + speed * 95);
        inkRef.current = clamp(inkRef.current - consume, INK_MIN, 1);
      }
      let nextInk = inkRef.current;
      const hit = Math.max(
        maxStrengthNear(strokesRef.current, p, inkHexRef.current, paletteRef.current),
        maxStrengthNear([current.current], p, inkHexRef.current, paletteRef.current, SELF_SKIP),
      );
      if (hit) nextInk = clamp(nextInk + 0.22, INK_MIN, 1);
      current.current.inks = [...(current.current.inks || []), nextInk];
      current.current.strengths = [
        ...(current.current.strengths || []),
        hit ? Math.min(6, hit + 1) : 1,
      ];
      if (inkRef.current < 0.45) current.current.worn = true;
    }

    if (tool === "whiteboard") {
      const t = clamp(speed / 0.0045, 0, 1);
      const width = current.current.width * (1.1 - 0.2 * t);
      current.current.widths = [...(current.current.widths || []), width];
    }

    current.current.points.push(p);
    lastPoint.current = p;
    lastTime.current = now;
    recoverAt.current = now;
    schedulePaint();
  };

  const endStroke = () => {
    if (!drawing.current) return;
    drawing.current = false;
    stopHoldLoop();
    recoverAt.current = performance.now();

    if (toolRef.current === "eraser" || rightErase.current) {
      const path = erasePath.current;
      const radius = eraseRadiusOverride.current;
      erasePath.current = [];
      rightErase.current = false;
      eraseRadiusOverride.current = undefined;
      if (path.length >= 1) {
        const next = eraseAlong(strokesRef.current, path, radius);
        strokesRef.current = next;
        onChange(next);
      }
      lastPoint.current = null;
      paintCommitted();
      paint();
      return;
    }

    const draft = current.current;
    current.current = null;
    lastPoint.current = null;
    if (!draft || (draft.points.length < 2 && !(draft.blots && draft.blots.length))) {
      paint();
      return;
    }
    if (draft.points.length < 2 && draft.blots?.length) {
      draft.points = [draft.blots[0], { x: draft.blots[0].x + 0.0008, y: draft.blots[0].y }];
      if (draft.inks) draft.inks = [draft.inks[0] ?? 1, draft.inks[0] ?? 1];
      if (draft.strengths) draft.strengths = [draft.strengths[0] ?? 1, draft.strengths[0] ?? 1];
    }

    const darkened =
      tool === "marker"
        ? darkenOverlaps(strokesRef.current, draft.points, inkHexRef.current, paletteRef.current)
        : strokesRef.current;
    const appended = [...darkened, draft];
    strokesRef.current = appended;
    onChange(appended);
    paintCommitted();
    paint();
  };

  const cursor = !drawingEnabled ? undefined : CURSORS[tool];

  return (
    <canvas
      ref={canvasRef}
      className={`marker-canvas${drawingEnabled ? " marker-canvas--active" : ""}`}
      style={{
        ...(cursor ? { cursor } : {}),
        ...(drawingEnabled ? { touchAction: "none" } : {}),
      }}
      aria-hidden={!drawingEnabled}
      aria-label={drawingEnabled ? "Lienzo de dibujo" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endStroke}
      onPointerCancel={endStroke}
      onContextMenu={(e) => {
        if (!eraseEnabled) return;
        if (editableAt(e.clientX, e.clientY, canvasRef.current)) return;
        e.preventDefault();
      }}
    />
  );
}
