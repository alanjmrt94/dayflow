import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { t } from "../i18n";

const MIN_W = 720;
const MIN_H = 480;

/**
 * Asa de redimensionado para ventana frameless (esquina inferior derecha).
 * Fuera del scale-stage para que el agarre no se encoja con el zoom.
 */
export function ResizeGrip({ onResizeEnd }: { onResizeEnd?: (w: number, h: number) => void }) {
  const dragging = useRef(false);

  const onPointerDown = async (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragging.current = true;
    const startX = e.screenX;
    const startY = e.screenY;
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);

    try {
      const rt = await import("../../wailsjs/runtime/runtime");
      const size = await rt.WindowGetSize();
      let lastW = size.w;
      let lastH = size.h;

      const onMove = (ev: PointerEvent) => {
        if (!dragging.current) return;
        lastW = Math.max(MIN_W, Math.round(size.w + (ev.screenX - startX)));
        lastH = Math.max(MIN_H, Math.round(size.h + (ev.screenY - startY)));
        rt.WindowSetSize(lastW, lastH);
      };

      const onUp = () => {
        dragging.current = false;
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        onResizeEnd?.(lastW, lastH);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    } catch {
      dragging.current = false;
    }
  };

  return (
    <div
      className="resize-grip"
      title={t("resize")}
      onPointerDown={(e) => void onPointerDown(e)}
      style={{ ["--wails-draggable" as string]: "no-drag" }}
    />
  );
}
