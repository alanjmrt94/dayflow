import { useEffect, useRef } from "react";
import type { DrawTool, MarkerColor, MarkerStroke, Point } from "../types";
import { strokeFill } from "../types";

type Props = {
  strokes: MarkerStroke[];
  color: MarkerColor;
  tool: DrawTool;
  drawingEnabled: boolean;
  onChange: (strokes: MarkerStroke[]) => void;
  onStrokeStart?: () => void;
};

const REINFORCE_DIST = 0.028;
const ERASE_RADIUS = 0.022;

function hashJitter(id: string, i: number): number {
  let h = 0;
  const s = `${id}:${i}`;
  for (let n = 0; n < s.length; n++) h = (h * 31 + s.charCodeAt(n)) | 0;
  return ((h % 1000) / 1000) * 2 - 1;
}

function strengthOf(s: MarkerStroke): number {
  return Math.min(6, Math.max(1, s.strength || 1));
}

function drawStroke(ctx: CanvasRenderingContext2D, stroke: MarkerStroke, w: number, h: number) {
  if (stroke.points.length < 2) return;
  const strength = strengthOf(stroke);
  const tool = stroke.tool || "marker";
  const baseW =
    tool === "pencil"
      ? stroke.width * 0.55
      : stroke.width * (1 + 0.18 * (strength - 1)) * (stroke.worn ? 0.85 : 1);
  const alpha =
    tool === "pencil"
      ? Math.min(0.95, stroke.opacity + 0.15)
      : Math.min(0.95, stroke.opacity + 0.06 * (strength - 1));

  ctx.save();
  ctx.strokeStyle = strokeFill(stroke.color, strength, alpha);
  ctx.globalAlpha = 1;
  ctx.lineWidth = baseW;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (tool === "marker") {
    ctx.shadowColor = strokeFill(stroke.color, strength, 0.25);
    ctx.shadowBlur = 1.5 + strength * 0.4;
  }
  ctx.beginPath();
  const first = stroke.points[0];
  const jitterAmp = tool === "pencil" ? 0.15 : stroke.worn ? 1.2 : 0.5;
  ctx.moveTo(first.x * w + hashJitter(stroke.id, 0) * jitterAmp * 0.4, first.y * h);
  for (let i = 1; i < stroke.points.length; i++) {
    const p = stroke.points[i];
    const jx = hashJitter(stroke.id, i) * jitterAmp;
    const jy = hashJitter(stroke.id, i + 97) * jitterAmp * 0.4;
    ctx.lineTo(p.x * w + jx, p.y * h + jy);
  }
  ctx.stroke();
  ctx.restore();
}

function dist(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function strokeProximity(a: Point[], b: Point[]): number {
  if (!a.length || !b.length) return 1;
  const sample = a.filter((_, i) => i % 3 === 0);
  let sum = 0;
  for (const p of sample) {
    let best = Infinity;
    for (const q of b) {
      best = Math.min(best, dist(p, q));
    }
    sum += best;
  }
  return sum / sample.length;
}

function findReinforceTarget(strokes: MarkerStroke[], draft: MarkerStroke): number {
  let bestIdx = -1;
  let best = REINFORCE_DIST;
  for (let i = 0; i < strokes.length; i++) {
    const s = strokes[i];
    if ((s.tool || "marker") !== "marker") continue;
    if (s.color !== draft.color) continue;
    const d = strokeProximity(draft.points, s.points);
    if (d < best) {
      best = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function eraseAlong(strokes: MarkerStroke[], path: Point[]): MarkerStroke[] {
  if (path.length < 2) return strokes;
  return strokes.filter((s) => {
    for (const p of s.points) {
      for (const q of path) {
        if (dist(p, q) < ERASE_RADIUS) return false;
      }
    }
    return true;
  });
}

export function MarkerCanvas({ strokes, color, tool, drawingEnabled, onChange, onStrokeStart }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const current = useRef<MarkerStroke | null>(null);
  const erasePath = useRef<Point[]>([]);
  const lastTime = useRef(0);
  const lastPoint = useRef<Point | null>(null);
  const strokesRef = useRef(strokes);
  strokesRef.current = strokes;

  const paint = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = rect.width;
    const h = rect.height;
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    ctx.clearRect(0, 0, w, h);
    for (const s of strokesRef.current) {
      drawStroke(ctx, s, w, h);
    }
    if (current.current && tool !== "eraser") {
      drawStroke(ctx, current.current, w, h);
    }
    if (tool === "eraser" && erasePath.current.length > 1) {
      ctx.save();
      ctx.strokeStyle = "rgba(180,180,180,0.45)";
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      const ep = erasePath.current;
      ctx.moveTo(ep[0].x * w, ep[0].y * h);
      for (let i = 1; i < ep.length; i++) ctx.lineTo(ep[i].x * w, ep[i].y * h);
      ctx.stroke();
      ctx.restore();
    }
  };

  useEffect(() => {
    paint();
    const onResize = () => paint();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [strokes, tool]);

  const toNorm = (e: React.PointerEvent): Point => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!drawingEnabled || e.button !== 0) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drawing.current = true;
    onStrokeStart?.();
    const p = toNorm(e);
    lastPoint.current = p;
    lastTime.current = performance.now();

    if (tool === "eraser") {
      erasePath.current = [p];
      paint();
      return;
    }

    current.current = {
      id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      color,
      points: [p],
      width: tool === "pencil" ? 2.4 + Math.random() * 0.6 : 6 + Math.random() * 2,
      opacity: tool === "pencil" ? 0.9 : 0.72,
      worn: false,
      tool,
      strength: 1,
    };
    paint();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const p = toNorm(e);

    if (tool === "eraser") {
      erasePath.current.push(p);
      // live erase preview by temporarily filtering
      paint();
      return;
    }

    if (!current.current) return;
    const now = performance.now();
    const dt = Math.max(now - lastTime.current, 1);
    const prev = lastPoint.current || p;
    const speed = dist(p, prev) / dt;
    if (tool === "marker" && speed > 0.0025) {
      current.current.worn = true;
      current.current.opacity = Math.max(0.35, current.current.opacity - 0.02);
    }
    current.current.points.push(p);
    lastPoint.current = p;
    lastTime.current = now;
    paint();
  };

  const endStroke = () => {
    if (!drawing.current) return;
    drawing.current = false;

    if (tool === "eraser") {
      const path = erasePath.current;
      erasePath.current = [];
      if (path.length >= 2) {
        onChange(eraseAlong(strokesRef.current, path));
      }
      lastPoint.current = null;
      paint();
      return;
    }

    const draft = current.current;
    current.current = null;
    lastPoint.current = null;
    if (!draft || draft.points.length < 2) {
      paint();
      return;
    }

    if (tool === "marker") {
      const idx = findReinforceTarget(strokesRef.current, draft);
      if (idx >= 0) {
        const next = strokesRef.current.map((s, i) => {
          if (i !== idx) return s;
          const strength = Math.min(6, strengthOf(s) + 1);
          return {
            ...s,
            strength,
            opacity: Math.min(0.92, s.opacity + 0.04),
            width: s.width + (strength <= 5 ? 0.35 : 0.15),
            // merge a few mid points to thicken coverage
            points: s.points.length < 40 ? [...s.points, ...draft.points.filter((_, j) => j % 5 === 0)] : s.points,
          };
        });
        onChange(next);
        paint();
        return;
      }
    }

    onChange([...strokesRef.current, draft]);
    paint();
  };

  const cursor =
    !drawingEnabled ? undefined : tool === "eraser" ? "cell" : tool === "pencil" ? "crosshair" : "crosshair";

  return (
    <canvas
      ref={canvasRef}
      className={`marker-canvas${drawingEnabled ? " marker-canvas--active" : ""}`}
      style={cursor ? { cursor } : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endStroke}
      onPointerCancel={endStroke}
    />
  );
}
